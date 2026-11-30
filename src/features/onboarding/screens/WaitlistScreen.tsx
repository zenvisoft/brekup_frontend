/** S9 · Waitlist Status: position + add invite code to jump ahead (+ notify on approval) */
import React from 'react';
import { AlertCircle, Bell, Mail, MessageSquare, Ticket } from 'lucide-react';
import type { InviteCodeError, NotifyPreferences } from '../types';
import { Accent, Banner, Button, Card, Field, ScreenTitle, StepHeader, Tag, TextInput } from '../components/ui';

export interface WaitlistScreenProps {
  position: number;
  total: number;
  inviteCode: string;
  onInviteCodeChange: (v: string) => void;
  inviteValidating: boolean;
  inviteError: InviteCodeError | null;
  onApplyInvite: () => void;
  notify: NotifyPreferences;
  onToggleNotify: (key: keyof NotifyPreferences) => void;
}

const ERROR_COPY: Record<InviteCodeError, string> = {
  invalid: "That code doesn't exist.",
  used: 'That code has already been used.',
  expired: 'That code has expired.',
};

const Toggle: React.FC<{ label: string; icon: React.ReactNode; on: boolean; onToggle: () => void }> = ({ label, icon, on, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    onClick={onToggle}
    className="flex w-full items-center justify-between py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brk-cobalt-400"
  >
    <span className="flex items-center gap-3 text-[15px]">
      <span className="text-brk-text-smoke">{icon}</span>
      {label}
    </span>
    <span className={`relative h-7 w-12 rounded-full transition ${on ? 'bg-brk-lime-300' : 'bg-brk-bg-vinyl'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${on ? 'left-6 bg-brk-lime-950' : 'left-1 bg-brk-neutral-500'}`} />
    </span>
  </button>
);

export const WaitlistScreen: React.FC<WaitlistScreenProps> = (p) => {
  const pct = Math.max(4, Math.round((1 - p.position / p.total) * 100));
  return (
    <>
      <StepHeader right={<Tag tone="amber">Waitlist</Tag>} />
      <ScreenTitle
        eyebrow="You're in line"
        title={
          <>
            Good things <Accent color="amber">take a minute</Accent>.
          </>
        }
        subtitle="We let people in in small batches to keep the vibe right. You're approved to join once your spot comes up."
      />

      <div className="flex flex-col gap-4">
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brk-text-ash">Your position</span>
              <p className="font-display text-5xl font-extrabold tracking-tight text-brk-amber-400">
                #{p.position.toLocaleString()}
              </p>
            </div>
            <span className="pb-2 text-sm text-brk-text-ash">of {p.total.toLocaleString()}</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-brk-bg-vinyl" aria-hidden="true">
            <div className="h-full rounded-full bg-brk-amber-400" style={{ width: `${pct}%` }} />
          </div>
        </Card>

        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (p.inviteCode.trim()) p.onApplyInvite();
            }}
            className="flex flex-col gap-3"
          >
            <Field label="Got an invite code? Skip the line" htmlFor="waitlist-invite" error={p.inviteError ? ERROR_COPY[p.inviteError] : undefined}>
              <TextInput
                id="waitlist-invite"
                value={p.inviteCode}
                onChange={(e) => p.onInviteCodeChange(e.target.value.toUpperCase())}
                placeholder="BRK-000-CODE"
                autoCapitalize="characters"
                spellCheck={false}
                invalid={!!p.inviteError}
                className="font-mono tracking-[0.12em]"
              />
            </Field>
            <Button type="submit" variant="lime" loading={p.inviteValidating} disabled={!p.inviteCode.trim()} icon={<Ticket size={18} />}>
              Jump ahead
            </Button>
          </form>
        </Card>

        <Card>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brk-text-ash">Tell me when I'm in</span>
          <div className="mt-1 divide-y divide-brk-line-chrome">
            <Toggle label="Push notification" icon={<Bell size={18} />} on={p.notify.push} onToggle={() => p.onToggleNotify('push')} />
            <Toggle label="SMS" icon={<MessageSquare size={18} />} on={p.notify.sms} onToggle={() => p.onToggleNotify('sms')} />
            <Toggle label="Email" icon={<Mail size={18} />} on={p.notify.email} onToggle={() => p.onToggleNotify('email')} />
          </div>
        </Card>

        {!p.notify.push && !p.notify.sms && !p.notify.email && (
          <Banner tone="warning" icon={<AlertCircle size={18} />}>
            With all notifications off, check back here to see when you're approved.
          </Banner>
        )}
      </div>
    </>
  );
};
