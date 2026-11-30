/** S12 · Community Rules: accept */
import React from 'react';
import { BottomActions, Button, Checkbox, ScreenTitle, StepHeader } from '../components/ui';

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

    <ol className="flex flex-col gap-3">
      {rules.map((r, i) => (
        <li key={r.title} className="flex gap-4 rounded-2xl border border-brk-line-chrome bg-brk-bg-booth p-4">
          <span className="font-mono text-sm font-bold text-brk-cherry-400">{String(i + 1).padStart(2, '0')}</span>
          <div className="flex flex-col gap-1">
            <span className="font-display text-[15px] font-bold">{r.title}</span>
            <span className="text-sm leading-relaxed text-brk-text-smoke">{r.body}</span>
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
