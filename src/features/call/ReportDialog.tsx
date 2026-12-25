/**
 * Report (the safety popup): a popup over a blurred call. Luxury theme. Lets you blur both faces and mute the call while you
 * decide, pick what happened, add context, then report (ends the call) or just skip.
 * The partner never sees this panel or the report.
 *
 * Built on Popup (native modal dialog over a blurred page).
 */
import React, { useEffect, useId, useState } from 'react';
import { Flag, ScanFace, ShieldCheck, VolumeX, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { messageOf } from '../../services/api';
import { Popup } from './Popup';
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';

const REASONS = [
  'Harassment or hateful behavior',
  'Sexual or inappropriate content',
  'Someone may be under 18',
  'Something else',
];

export interface ReportDialogProps {
  open: boolean;
  partnerName: string;
  blurFaces: boolean;
  muteAudio: boolean;
  onBlurFaces: (on: boolean) => void;
  onMuteAudio: (on: boolean) => void;
  /** Back to the call without reporting. */
  onCancel: () => void;
  /** Report sent: leave the call. */
  onSubmit: (report: { reason: string; context: string }) => Promise<void>;
  /** Move on to the next person without reporting. */
  onSkip: () => void;
}

const Toggle: React.FC<{ icon: LucideIcon; label: string; on: boolean; onChange: (on: boolean) => void }> = ({
  icon: Icon,
  label,
  on,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={() => onChange(!on)}
    className="flex w-full items-center gap-3.5 py-3 text-left text-[14px] text-lux-ivory transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
  >
    <Icon size={17} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
    <span className="flex-1">{label}</span>
    <span
      aria-hidden="true"
      className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300 ${on ? 'border-lux-champagne bg-lux-champagne' : 'border-lux-line'}`}
    >
      <span className={`absolute top-[3px] h-4 w-4 rounded-full transition-all duration-300 ${on ? 'left-[22px] bg-lux-onyx' : 'left-[3px] bg-lux-taupe'}`} />
    </span>
  </button>
);
export const ReportDialog: React.FC<ReportDialogProps> = ({
  open,
  partnerName,
  blurFaces,
  muteAudio,
  onBlurFaces,
  onMuteAudio,
  onCancel,
  onSubmit,
  onSkip,
}) => {
  const [reason, setReason] = useState<string | null>(null);
  const [context, setContext] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const descId = useId();

  // Start fresh each time it opens.
  useEffect(() => {
    if (!open) return;
    setReason(null);
    setContext('');
    setError(null);
  }, [open]);

  return (
    <Popup open={open} onClose={onCancel} labelledBy={titleId} describedBy={descId} lux className="p-6 sm:p-9">
      {/* Header: one line of title, one line of reassurance. */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Eyebrow>
            <ShieldCheck size={13} strokeWidth={1.5} /> Private to you
          </Eyebrow>
          <h2 id={titleId} className="mt-3 font-lux-display text-[2rem] uppercase leading-none tracking-[-0.035em]">
            Safety <Accent>first</Accent>
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="-mr-1 grid h-10 w-10 shrink-0 place-items-center border border-lux-line-soft text-lux-taupe transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
        >
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>
      <p id={descId} className="mt-3 text-[14px] leading-relaxed text-lux-taupe">
        {partnerName} won’t see this. While you decide, their face and sound are hidden on your device only.
      </p>

      {/* Protections */}
      <div className="mt-6 divide-y divide-lux-line-soft border-y border-lux-line-soft">
        <Toggle icon={ScanFace} label="Blur both faces" on={blurFaces} onChange={onBlurFaces} />
        <Toggle icon={VolumeX} label="Mute call audio" on={muteAudio} onChange={onMuteAudio} />
      </div>

      <form
        className="mt-7"
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason || sending) return;
          setSending(true);
          setError(null);
          onSubmit({ reason, context: context.trim() })
            .catch((err) => setError(messageOf(err)))
            .finally(() => setSending(false));
        }}
      >
        <fieldset>
          <legend className="mb-3 font-lux-label text-[12px] text-lux-taupe">What would you like to report?</legend>
          <div className="flex flex-col gap-2">
            {REASONS.map((r) => {
              const picked = reason === r;
              return (
                <label
                  key={r}
                  className={`flex cursor-pointer items-center gap-4 border px-4 py-3.5 text-[14px] transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lux-champagne ${
                    picked ? 'border-lux-champagne bg-lux-oxblood text-lux-ivory' : 'border-lux-line-soft text-lux-ivory hover:border-lux-line'
                  }`}
                >
                  <input type="radio" name="reason" value={r} checked={picked} onChange={() => setReason(r)} className="sr-only" />
                  {/* Diamond radio */}
                  <span aria-hidden="true" className="relative grid h-4 w-4 shrink-0 place-items-center">
                    <span className={`absolute h-3 w-3 rotate-45 border transition-colors ${picked ? 'border-lux-champagne' : 'border-lux-taupe'}`} />
                    {picked && <span className="h-1.5 w-1.5 rotate-45 bg-lux-champagne" />}
                  </span>
                  {r}
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="mt-6 block">
          <span className="font-lux-label text-[12px] text-lux-taupe">Add context · optional</span>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder="Tell our safety team a little more…"
            className="mt-2 block w-full resize-none border-0 border-b border-lux-line bg-transparent px-0 py-2.5 text-[14px] text-lux-ivory caret-lux-champagne placeholder:text-lux-taupe placeholder:opacity-60 focus:border-lux-champagne focus:outline-none"
          />
        </label>

        <div className="mt-7">
          {error && <p role="alert" className="mb-3 text-[13px] text-lux-garnet-light">{error}</p>}
          <Button type="submit" loading={sending} disabled={!reason} icon={<Flag size={17} strokeWidth={1.5} />} arrow={false}>
            Submit report &amp; leave call
          </Button>
        </div>
      </form>

      {/* Stacked under the main button, full width, so neither wraps on a phone */}
      <div className="mt-2 flex flex-col">
        <button
          type="button"
          onClick={onCancel}
          className="flex h-11 w-full items-center justify-center font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne"
        >
          Cancel &amp; return to call
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="flex h-11 w-full items-center justify-center font-lux-label text-[12px] text-lux-champagne transition-colors duration-300 hover:text-lux-champagne-soft focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne"
        >
          Just skip instead →
        </button>
      </div>

      <p className="mt-4 border-t border-lux-line-soft pt-4 text-[12px] leading-relaxed text-lux-taupe">
        Reporting ends this call and alerts our safety team. Skipping simply moves you on, it doesn’t send a report.
      </p>
    </Popup>
  );
};