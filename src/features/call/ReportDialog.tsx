/**
 * Report: a glass popup over a blurred call. Lets you blur both faces and mute the call while you
 * decide, pick what happened, add context, then report (ends the call) or just skip.
 * The partner never sees this panel or the report.
 *
 * Built on Popup (native modal dialog over a blurred page).
 */
import React, { useEffect, useId, useState } from 'react';
import { Flag, ScanFace, ShieldCheck, VolumeX, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Popup } from './Popup';
import { Button } from '../onboarding/components/ui';
import { PINK } from './Playground';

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
  onSubmit: (report: { reason: string; context: string }) => void;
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
    className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-white/[0.05]"
  >
    <Icon size={17} className="shrink-0 text-brk-text-smoke" />
    <span className="flex-1">{label}</span>
    <span
      aria-hidden="true"
      className="relative h-6 w-11 shrink-0 rounded-full border border-white/15 transition-colors"
      style={{ background: on ? PINK : 'rgba(255,255,255,0.12)' }}
    >
      <span
        className="absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-[left] duration-200"
        style={{ left: on ? 'calc(100% - 20px)' : '2px' }}
      />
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
  const titleId = useId();
  const descId = useId();

  // Start fresh each time it opens.
  useEffect(() => {
    if (!open) return;
    setReason(null);
    setContext('');
  }, [open]);

  return (
    <Popup open={open} onClose={onCancel} labelledBy={titleId} describedBy={descId}>
        {/* Header */}
        <div className="flex items-start gap-3">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/15"
            style={{ background: `color-mix(in oklab, ${PINK} 22%, transparent)` }}
          >
            <ShieldCheck size={20} style={{ color: PINK }} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-display text-[1.6rem] font-extrabold leading-tight tracking-tight">
              Safety comes first
            </h2>
            <p id={descId} className="mt-1 text-[13px] leading-snug text-brk-text-smoke">
              Control what you see, or tell us what happened. {partnerName} won’t see this panel or your report.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="-mr-1 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-brk-text-smoke transition-colors hover:bg-white/10 hover:text-brk-text-cream"
          >
            <X size={18} />
          </button>
        </div>

        {/* Comfort note */}
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-3 text-[13px] leading-snug">
          <span className="font-display font-extrabold">Your comfort isn’t up for debate.</span>{' '}
          <span className="text-brk-text-smoke">Faces and audio are only hidden on your device while you review. Your report stays confidential.</span>
        </p>

        {/* Protections */}
        <div className="mt-3 rounded-2xl border border-white/10 bg-black/20 p-1">
          <Toggle icon={ScanFace} label="Blur both faces" on={blurFaces} onChange={onBlurFaces} />
          <Toggle icon={VolumeX} label="Mute call audio" on={muteAudio} onChange={onMuteAudio} />
        </div>

        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (reason) onSubmit({ reason, context: context.trim() });
          }}
        >
          <fieldset>
            <legend className="mb-2.5 text-sm font-bold">What would you like to report?</legend>
            <div className="flex flex-col gap-2">
              {REASONS.map((r) => {
                const picked = reason === r;
                return (
                  <label
                    key={r}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3 text-[13px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white/70"
                    style={{
                      borderColor: picked ? PINK : 'rgba(255,255,255,0.1)',
                      background: picked ? `color-mix(in oklab, ${PINK} 14%, transparent)` : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <input type="radio" name="reason" value={r} checked={picked} onChange={() => setReason(r)} className="sr-only" />
                    <span
                      aria-hidden="true"
                      className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2 transition-colors"
                      style={{ borderColor: picked ? PINK : 'rgba(255,255,255,0.35)' }}
                    >
                      {picked && <span className="h-2 w-2 rounded-full" style={{ background: PINK }} />}
                    </span>
                    {r}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="mt-4 block">
            <span className="text-xs font-semibold text-brk-text-smoke">Add context (optional)</span>
            <textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              rows={2}
              maxLength={500}
              placeholder="Tell our safety team a little more…"
              className="mt-1.5 block w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-3.5 py-3 text-[13px] text-brk-text-cream placeholder:text-white/35 focus:border-white/30 focus:outline-none"
            />
          </label>

          <div className="mt-4">
            <Button type="submit" disabled={!reason} icon={<Flag size={18} />} arrow={false}>
              Submit report & leave call
            </Button>
          </div>
        </form>

        <div className="mt-3 flex items-center justify-between text-[13px]">
          <button type="button" onClick={onCancel} className="rounded-full px-2 py-1.5 -ml-2 text-brk-text-smoke transition-colors hover:text-brk-text-cream">
            Cancel & return to call
          </button>
          <button type="button" onClick={onSkip} className="-mr-2 rounded-full px-2 py-1.5 font-semibold transition-opacity hover:opacity-80" style={{ color: PINK }}>
            Just skip instead →
          </button>
        </div>

        <p className="mt-3 border-t border-white/10 pt-3 text-[11px] leading-snug text-white/45">
          Reporting ends this call and alerts our safety team. Skipping simply moves you on, it doesn’t send a report.
        </p>
    </Popup>
  );
};
