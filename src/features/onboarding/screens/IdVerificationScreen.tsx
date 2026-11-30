/** Scoring engine → "Suspected minor" → ID verification required */
import React from 'react';
import { CheckCircle2, IdCard, Upload } from 'lucide-react';
import { BottomActions, Button, Card, ScreenTitle, StatusIcon, StepHeader } from '../components/ui';

export interface IdVerificationScreenProps {
  frontFileName: string | null;
  backFileName: string | null;
  onPickFront: (file: File) => void;
  onPickBack: (file: File) => void;
  submitting: boolean;
  onSubmit: () => void;
}

const UploadSlot: React.FC<{ id: string; label: string; fileName: string | null; onPick: (f: File) => void }> = ({
  id,
  label,
  fileName,
  onPick,
}) => (
  <label
    htmlFor={id}
    className={`flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed p-4 transition hover:bg-brk-bg-vinyl ${
      fileName ? 'border-brk-lime-600' : 'border-brk-neutral-600'
    }`}
  >
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brk-bg-vinyl">
      {fileName ? <CheckCircle2 size={20} className="text-brk-lime-300" /> : <Upload size={20} className="text-brk-text-smoke" />}
    </span>
    <span className="flex min-w-0 flex-col">
      <span className="font-display text-sm font-bold">{label}</span>
      <span className="truncate text-sm text-brk-text-ash">{fileName ?? 'Photo or scan, JPG/PNG/PDF'}</span>
    </span>
    <input
      id={id}
      type="file"
      accept="image/*,application/pdf"
      capture="environment"
      className="sr-only"
      onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
    />
  </label>
);

export const IdVerificationScreen: React.FC<IdVerificationScreenProps> = ({
  frontFileName,
  backFileName,
  onPickFront,
  onPickBack,
  submitting,
  onSubmit,
}) => (
  <>
    <StepHeader />
    <StatusIcon tone="amber">
      <IdCard size={34} />
    </StatusIcon>
    <ScreenTitle
      eyebrow="One more check"
      title="We need to verify your age."
      subtitle="Upload a government ID. We only check your date of birth and delete the image after verification."
    />

    <Card className="flex flex-col gap-3">
      <UploadSlot id="id-front" label="Front of ID" fileName={frontFileName} onPick={onPickFront} />
      <UploadSlot id="id-back" label="Back of ID" fileName={backFileName} onPick={onPickBack} />
    </Card>

    <BottomActions>
      <p className="text-center text-xs text-brk-text-ash">Accepted: Aadhaar, passport, driving licence, voter ID.</p>
      <Button onClick={onSubmit} loading={submitting} disabled={!frontFileName || !backFileName}>
        Submit ID
      </Button>
    </BottomActions>
  </>
);
