/** S9 · Waitlist Status: position + add invite code to jump ahead (+ notify on approval) */
import React from 'react';
import { AlertCircle, Bell, Mail, MessageSquare, Ticket } from 'lucide-react';
import type { InviteCodeError, NotifyPreferences } from '../types';
import { Accent, Banner, Button, Card, Field, ScreenTitle, StepHeader, Tag, TextInput } from '../components/lux';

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
    className="flex w-full items-center justify-between py-3.5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
  >
    <span className="flex items-center gap-3 text-[15px]">
      <span className="text-lux-champagne">{icon}</span>
      {label}
    </span>
    <span className={`relative h-6 w-11 rounded-full border transition-colors duration-300 ${on ? 'border-lux-champagne bg-lux-champagne' : 'border-lux-line'}`}>
      <span className={`absolute top-[3px] h-4 w-4 rounded-full transition-all duration-300 ${on ? 'left-[22px] bg-lux-onyx' : 'left-[3px] bg-lux-taupe'}`} />
    </span>
  </button>
);

export const WaitlistScreen: React.FC<WaitlistScreenProps> = (p) => {
  const pct = Math.max(4, Math.round((1 - p.position / p.total) * 100));
  return (
    <>
      <StepHeader right={<Tag tone="gold">Waitlist</Tag>} />
      <ScreenTitle
        eyebrow="You're in line"
        title={
          <>
            Good things <Accent>take a minute</Accent>.
          </>
        }
        subtitle="We let people in in small batches to keep the vibe right. Once your spot comes up, this page moves on by itself."
      />

      <div className="flex flex-col gap-4">
        <Card>
          <div className="flex items-end justify-between">
            <div>
              <span className="font-lux-label text-[12px] text-lux-taupe">Your position</span>
              <p className="mt-2 font-lux-display text-6xl italic leading-none tracking-tight text-lux-champagne">
                #{p.position.toLocaleString()}
              </p>
            </div>
            <span className="pb-1 font-lux-label text-[12px] text-lux-taupe">of {p.total.toLocaleString()}</span>
          </div>
          <div className="mt-6 h-px bg-lux-line-soft" aria-hidden="true">
            <div className="h-px bg-lux-champagne" style={{ width: `${pct}%` }} />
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
                className="font-lux-label !text-[17px] !tracking-[0.25em]"
              />
            </Field>
            <Button type="submit" variant="gold" loading={p.inviteValidating} disabled={!p.inviteCode.trim()} icon={<Ticket size={18} strokeWidth={1.5} />}>
              Jump ahead
            </Button>
          </form>
        </Card>

        <Card>
          <span className="font-lux-label text-[12px] text-lux-taupe">Tell me when I'm in</span>
          <div className="mt-2 divide-y divide-lux-line">
            <Toggle label="Push notification" icon={<Bell size={18} strokeWidth={1.25} />} on={p.notify.push} onToggle={() => p.onToggleNotify('push')} />
            <Toggle label="SMS" icon={<MessageSquare size={18} strokeWidth={1.25} />} on={p.notify.sms} onToggle={() => p.onToggleNotify('sms')} />
            <Toggle label="Email" icon={<Mail size={18} strokeWidth={1.25} />} on={p.notify.email} onToggle={() => p.onToggleNotify('email')} />
          </div>
        </Card>

        {!p.notify.push && !p.notify.sms && !p.notify.email && (
          <Banner tone="warning" icon={<AlertCircle size={18} strokeWidth={1.5} />}>
            With all notifications off, check back here to see when you're approved.
          </Banner>
        )}
      </div>
    </>
  );
};
