/** Scoring engine → "Suspected minor" → ID verification required */
import React from 'react';
import { CheckCircle2, IdCard, Upload } from 'lucide-react';
import { BottomActions, Button, Card, ScreenTitle, StatusIcon, StepHeader } from '../components/lux';

export interface IdVerificationScreenProps {
  frontFileName: string | null;
  backFileName: string | null;
  onPickFront: (file: File) => void;
  onPickBack: (file: File) => void;
  submitting: boolean;
  error?: string | null;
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
    className={`flex cursor-pointer items-center gap-4 border p-4 transition-colors duration-300 hover:border-lux-champagne ${
      fileName ? 'border-lux-champagne' : 'border-dashed border-lux-line'
    }`}
  >
    <span className="grid h-11 w-11 shrink-0 place-items-center border border-lux-line-soft">
      {fileName ? <CheckCircle2 size={20} strokeWidth={1.25} className="text-lux-champagne" /> : <Upload size={20} strokeWidth={1.25} className="text-lux-taupe" />}
    </span>
    <span className="flex min-w-0 flex-col">
      <span className="font-lux-label text-[13px] text-lux-ivory">{label}</span>
      <span className="truncate text-sm text-lux-taupe">{fileName ?? 'Photo or scan, JPG/PNG/PDF'}</span>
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
  error,
  onSubmit,
}) => (
  <>
    <StepHeader />
    <StatusIcon>
      <IdCard size={30} strokeWidth={1.25} />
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
      {error && <p role="alert" className="text-center text-[13px] text-lux-garnet-light">{error}</p>}
      <p className="text-center text-xs text-lux-taupe">Accepted: Aadhaar, passport, driving licence, voter ID.</p>
      <Button onClick={onSubmit} loading={submitting} disabled={!frontFileName || !backFileName}>
        Submit ID
      </Button>
    </BottomActions>
  </>
);
