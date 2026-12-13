/** S12 · Community Rules: accept */
import React from 'react';
import { BottomActions, Button, Checkbox, ScreenTitle, StepHeader } from '../components/lux';

export interface CommunityRulesScreenProps {
  rules: { title: string; body: string }[];
  agreed: boolean;
  onAgreedChange: (v: boolean) => void;
  submitting: boolean;
  onAccept: () => void;
}

export const CommunityRulesScreen: React.FC<CommunityRulesScreenProps> = ({ rules, agreed, onAgreedChange, submitting, onAccept }) => (
  <>
    <StepHeader step={1} totalSteps={2} />
    <ScreenTitle eyebrow="House rules" title="Keep the booth fun." subtitle="Break these and you're out. No second chances on safety." />

    <ol className="flex flex-col border-t border-lux-line">
      {rules.map((r, i) => (
        <li key={r.title} className="flex gap-5 border-b border-lux-line py-5">
          <span className="font-lux-display text-xl italic leading-none text-lux-champagne">{String(i + 1).padStart(2, '0')}</span>
          <div className="flex flex-col gap-1">
            <span className="font-lux-label text-[13px] text-lux-ivory">{r.title}</span>
            <span className="text-sm leading-relaxed text-lux-taupe">{r.body}</span>
          </div>
        </li>
      ))}
    </ol>

    <BottomActions>
      <Checkbox id="rules-agree" checked={agreed} onChange={onAgreedChange}>
        I've read the rules and I'll follow them.
      </Checkbox>
      <Button onClick={onAccept} disabled={!agreed} loading={submitting}>
        Accept and continue
      </Button>
    </BottomActions>
  </>
);
