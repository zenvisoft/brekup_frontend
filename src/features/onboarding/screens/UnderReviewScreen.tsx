/**
 * Post-submit: Priority / Standard verification queue → scoring engine,
 * and the "Human review queue" (borderline) variant.
 */
import React from 'react';
import { Clock, UserSearch, Users } from 'lucide-react';
import { QueueAnimation } from '../components/QueueAnimation';
import type { QueueStats } from '../types';
import { Accent, BottomActions, Button, Card, ScreenTitle, StatusIcon, StepHeader } from '../components/lux';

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
  <div className="flex flex-col gap-3 border border-lux-line-soft bg-lux-surface p-5">
    <span className="flex items-center gap-2 font-lux-label text-[12px] text-lux-taupe">
      {icon}
      {label}
    </span>
    <span className="font-lux-display text-[2.25rem] italic leading-none tabular-nums text-lux-champagne">{value}</span>
  </div>
);

const STEPS = ['Application received', 'Safety & authenticity checks', 'Decision'];

export const UnderReviewScreen: React.FC<UnderReviewScreenProps> = ({ variant, queue, stats, onCheckStatus, checking }) => (
  <>
    <StepHeader />

    {variant === 'human-review' ? (
      <StatusIcon>
        <UserSearch size={30} strokeWidth={1.25} />
      </StatusIcon>
    ) : (
      <QueueAnimation className="mb-8" />
    )}

    {variant === 'queue' ? (
      <ScreenTitle
        eyebrow="Application submitted"
        title={
          <>
            We're <Accent>checking</Accent> your vibe.
          </>
        }
        subtitle={
          stats
            ? 'Keep this page open: it moves on by itself the moment there’s a decision.'
            : queue === 'priority'
            ? 'Invited applicants are usually reviewed within a few minutes. This page moves on by itself.'
            : 'Most decisions take under 24 hours. This page moves on by itself, or come back later.'
        }
      />
    ) : (
      <ScreenTitle
        eyebrow="Taking a closer look"
        title="A human is reviewing your application."
        subtitle="Nothing's wrong. Some applications just need a second pair of eyes. This usually takes 1–2 days. This page moves on by itself once it's done."
      />
    )}

    {variant === 'queue' && stats && (
      <div className="mb-3 grid grid-cols-2 gap-3" aria-live="polite">
        <Stat icon={<Users size={12} strokeWidth={1.5} />} label="Ahead of you" value={stats.ahead.toLocaleString()} />
        <Stat icon={<Clock size={12} strokeWidth={1.5} />} label="Est. wait" value={formatEta(stats.etaMinutes)} />
      </div>
    )}

    <Card>
      <ol className="flex flex-col gap-5" aria-label="Review progress">
        {STEPS.map((label, i) => {
          const done = i === 0 || (variant === 'human-review' && i === 1);
          const active = !done && (i === 1 || (variant === 'human-review' && i === 2));
          return (
            <li key={label} className="flex items-center gap-4">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full border font-lux-display text-[13px] italic ${
                  done ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : active ? 'border-lux-champagne text-lux-champagne animate-pulse' : 'border-lux-line-soft text-lux-taupe'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className={`text-[15px] ${done || active ? 'text-lux-ivory' : 'text-lux-taupe'}`}>{label}</span>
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
