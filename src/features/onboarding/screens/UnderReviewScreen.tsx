/**
 * Post-submit: Priority / Standard verification queue → scoring engine,
 * and the "Human review queue" (borderline) variant.
 */
import React from 'react';
import { Clock, UserSearch, Users } from 'lucide-react';
import { QueueAnimation } from '../components/QueueAnimation';
import type { QueueStats } from '../types';
import { Accent, BottomActions, Button, Card, ScreenTitle, StatusIcon, StepHeader } from '../components/ui';

export interface UnderReviewScreenProps {
  variant: 'queue' | 'human-review';
  queue: 'priority' | 'standard';
  /** Queue size and estimated wait. Hidden when the backend doesn't send it. */
  stats?: QueueStats | null;
  /** Fetches the latest decision and moves on to the matching screen. */
  onCheckStatus: () => void;
  checking: boolean;
}

/** 8 → "~8 min", 1080 → "~18 hrs", 2880 → "~2 days". */
export const formatEta = (minutes: number): string => {
  if (minutes < 60) return `~${Math.max(1, Math.round(minutes))} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `~${hours} ${hours === 1 ? "hr" : "hrs"}`;
  const days = Math.round(hours / 24);
  return `~${days} ${days === 1 ? "day" : "days"}`;
};

const Stat: React.FC<{ icon: React.ReactNode; value: string; label: string }> = ({ icon, value, label }) => (
  <div className="flex flex-col gap-1 rounded-3xl border border-brk-line-chrome bg-brk-bg-booth p-5">
    <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-brk-text-smoke">
      {icon}
      {label}
    </span>
    <span className="font-display text-[1.75rem] font-extrabold leading-none tracking-tight tabular-nums text-brk-text-cream">{value}</span>
  </div>
);

const STEPS = ['Application received', 'Safety & authenticity checks', 'Decision'];

export const UnderReviewScreen: React.FC<UnderReviewScreenProps> = ({ variant, queue, stats, onCheckStatus, checking }) => (
  <>
    <StepHeader />

    {variant === 'human-review' ? (
      <StatusIcon tone="amber">
        <UserSearch size={34} />
      </StatusIcon>
    ) : (
      <QueueAnimation className="mb-8" />
    )}

    {variant === 'queue' ? (
      <ScreenTitle
        eyebrow="Application submitted"
        title={
          <>
            We're <Accent color="cobalt">checking</Accent> your vibe.
          </>
        }
        subtitle={
          stats
            ? 'You can close the app. We’ll notify you the moment there’s a decision.'
            : queue === 'priority'
            ? 'Invited applicants are usually reviewed within a few minutes. You can close the app — we’ll notify you.'
            : 'Most decisions take under 24 hours. You can close the app — we’ll notify you.'
        }
      />
    ) : (
      <ScreenTitle
        eyebrow="Taking a closer look"
        title="A human is reviewing your application."
        subtitle="Nothing's wrong. Some applications just need a second pair of eyes. This usually takes 1–2 days."
      />
    )}

    {variant === 'queue' && stats && (
      <div className="mb-3 grid grid-cols-2 gap-3" aria-live="polite">
        <Stat icon={<Users size={12} />} label="Ahead of you" value={stats.ahead.toLocaleString()} />
        <Stat icon={<Clock size={12} />} label="Est. wait" value={formatEta(stats.etaMinutes)} />
      </div>
    )}

    <Card>
      <ol className="flex flex-col gap-4" aria-label="Review progress">
        {STEPS.map((label, i) => {
          const done = i === 0 || (variant === 'human-review' && i === 1);
          const active = !done && (i === 1 || (variant === 'human-review' && i === 2));
          return (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full font-mono text-[11px] font-bold ${
                  done ? 'bg-brk-lime-300 text-brk-lime-950' : active ? 'bg-brk-cobalt-500 text-brk-cobalt-50 animate-pulse' : 'bg-brk-bg-vinyl text-brk-text-ash'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className={done || active ? 'text-brk-text-cream' : 'text-brk-text-ash'}>{label}</span>
            </li>
          );
        })}
      </ol>
    </Card>

    <BottomActions>
      <Button onClick={onCheckStatus} loading={checking}>
        Check my status
      </Button>
    </BottomActions>
  </>
);
