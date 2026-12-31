/**
 * Onboarding UI primitives, luxury theme ("Garnet and champagne").
 *
 * Dark editorial look: onyx base, thin champagne hairlines, Playfair Display headlines with one
 * champagne italic accent, Inter in spaced capitals for labels and buttons, Inter for body.
 * Garnet is the only filled colour (primary buttons). No shadows, square corners.
 *
 * The older neobrutal primitives in ./ui.tsx are still used by the other pages until they move over.
 */
import React from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { Embers } from '../../../components/common/Embers';

const FOCUS = 'focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne';

/* ── Layout ─────────────────────────────────────────────────────────── */

/**
 * Page layout.
 * - Below `lg`: single column, form fills the screen, actions pinned to the bottom.
 * - `lg` and up: split screen. `hero` on the left (sticky), form vertically centered on the right.
 */
export const OnboardingShell: React.FC<{ hero?: React.ReactNode; children: React.ReactNode }> = ({ hero, children }) => (
  <div className="relative min-h-dvh bg-lux-onyx font-lux-body text-lux-ivory antialiased selection:bg-lux-champagne selection:text-lux-onyx lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    <Embers count={20} />
    {hero}
    <main className="relative flex min-h-dvh flex-col overflow-x-clip lg:justify-center lg:border-l lg:border-lux-line">
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:max-w-[30rem] lg:flex-none lg:px-10 lg:py-16">
        {children}
      </div>
    </main>
  </div>
);

/** The logo, at the size of a header. */
export const Wordmark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <img src="/onboarding/Logo-com.png" alt="Brekup.com" width={1481} height={306} className={`h-6 w-auto ${className}`} />
);

/**
 * Progress as diamonds on a hairline, the same set as QueueAnimation on the review screen:
 * filled for finished steps, a framed diamond for this one, outlines for the rest.
 */
const StepDiamonds: React.FC<{ step: number; total: number }> = ({ step, total }) => {
  const now = step - 1;
  // Centre of each diamond. The outer two are pulled in by half their width, so they line up with the text below.
  const at = (i: number) => {
    const inset = i === now ? 16 : 7;
    return i === 0 ? `${inset}px` : i === total - 1 ? `calc(100% - ${inset}px)` : `${(i / (total - 1)) * 100}%`;
  };
  const diamond = (i: number, size: number, look: string) => (
    <span className={`absolute top-1/2 block rotate-45 ${look}`} style={{ width: size, height: size, marginTop: -size / 2, marginLeft: -size / 2, left: at(i) }} />
  );
  return (
    <div className="relative h-8" role="progressbar" aria-label="Application progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-valuetext={`Step ${step} of ${total}`}>
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-lux-line" />
      {/* The gold part grows from the last step to this one */}
      <span className="lux-track absolute left-0 top-1/2 h-px origin-left bg-lux-champagne" style={{ width: at(now), ['--lux-track-from' as string]: now > 0 ? (now - 1) / now : 0 }} />
      {Array.from({ length: total }, (_, i) => (
        <React.Fragment key={i}>
          {i === now ? (
            <>
              {diamond(i, 22, 'border border-lux-champagne bg-lux-onyx')}
              {diamond(i, 8, 'lux-step-core bg-lux-champagne')}
            </>
          ) : (
            diamond(i, 9, i < now ? 'border border-lux-champagne bg-lux-champagne' : 'border border-lux-taupe bg-lux-onyx')
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export const StepHeader: React.FC<{
  onBack?: () => void;
  step?: number;
  totalSteps?: number;
  right?: React.ReactNode;
}> = ({ onBack, step, totalSteps, right }) => (
  <header className="flex flex-col gap-3 pb-8">
    <div className="flex h-10 items-center justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className={`-ml-1 flex h-10 items-center gap-2 text-lux-taupe transition-colors hover:text-lux-ivory ${FOCUS}`}
        >
          <ArrowLeft size={18} strokeWidth={1.5} />
          <span className="font-lux-label text-[12px]">Back</span>
        </button>
      ) : (
        // On desktop the logo lives in the hero panel.
        <Wordmark className="lg:invisible" />
      )}
      {step && totalSteps ? (
        <span className="font-lux-label text-[12px] text-lux-taupe">
          Step <span className="text-lux-champagne">{String(step).padStart(2, '0')}</span> / {String(totalSteps).padStart(2, '0')}
        </span>
      ) : (
        right
      )}
    </div>
    {step && totalSteps ? (
      <StepDiamonds step={step} total={totalSteps} />
    ) : null}
  </header>
);

/**
 * Small spaced capitals above a headline, with a short champagne rule.
 * `centered`: a rule on both sides, so the text sits on the true centre of a centred layout.
 */
export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string; centered?: boolean }> = ({ children, className = '', centered = false }) => (
  <span className={`flex items-center gap-3 font-lux-label text-[12px] text-lux-champagne ${centered ? 'justify-center' : ''} ${className}`}>
    <span aria-hidden="true" className="h-px w-6 bg-lux-champagne" />
    {children}
    {centered && <span aria-hidden="true" className="h-px w-6 bg-lux-champagne" />}
  </span>
);

export const ScreenTitle: React.FC<{ eyebrow?: string; title: React.ReactNode; subtitle?: React.ReactNode }> = ({
  eyebrow,
  title,
  subtitle,
}) => (
  <div className="flex flex-col gap-4 pb-9">
    {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
    <h1 className="lux-heading text-lux-ivory">{title}</h1>
    {subtitle && <p className="text-[15px] leading-relaxed text-lux-taupe">{subtitle}</p>}
  </div>
);

/** Champagne serif italic for one accent word or phrase in a headline, e.g. <Accent>three minutes</Accent>. */
export const Accent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="font-lux-display normal-case italic tracking-[0.005em] text-lux-champagne">{children}</span>
);

/** Thin horizontal champagne rule. */
export const Rule: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span aria-hidden="true" className={`block h-px bg-lux-line ${className}`} />
);

/** Pins actions to the bottom on mobile; sits right under the content on desktop. */
export const BottomActions: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mt-auto flex flex-col gap-4 pt-10 lg:mt-0 lg:pt-12">{children}</div>
);

/* ── Buttons ────────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'gold';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    loading?: boolean;
    icon?: React.ReactNode;
    /** Trailing arrow. Defaults to on for primary and gold buttons. */
    arrow?: boolean;
  }
> = ({ variant = 'primary', loading, icon, arrow, children, className = '', disabled, ...rest }) => {
  const styles: Record<ButtonVariant, string> = {
    primary:
      'bg-lux-garnet text-lux-ivory hover:bg-lux-garnet-hover disabled:bg-transparent disabled:text-lux-taupe disabled:ring-1 disabled:ring-inset disabled:ring-lux-line-soft',
    gold: 'bg-lux-champagne text-lux-onyx hover:bg-lux-champagne-soft disabled:bg-transparent disabled:text-lux-taupe disabled:ring-1 disabled:ring-inset disabled:ring-lux-line-soft',
    secondary:
      'bg-transparent text-lux-ivory ring-1 ring-inset ring-lux-line hover:ring-lux-champagne hover:text-lux-champagne-soft disabled:text-lux-taupe disabled:ring-lux-line-soft',
    ghost: 'text-lux-taupe hover:text-lux-ivory disabled:opacity-50',
  };
  const showArrow = (arrow ?? (variant === 'primary' || variant === 'gold')) && !loading;

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`lux-btn group flex h-14 w-full items-center justify-center gap-3 px-6 font-lux-label text-[14px] disabled:cursor-not-allowed ${variant === 'primary' || variant === 'gold' ? 'lux-sheen' : ''} ${FOCUS} ${styles[variant]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={17} className="animate-spin" /> : icon}
      {children}
      {showArrow && (
        <ArrowRight
          size={17}
          strokeWidth={1.5}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1 group-disabled:translate-x-0 motion-reduce:transform-none"
        />
      )}
    </button>
  );
};

export const TextLink: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...rest }) => (
  <button
    type="button"
    className={`font-medium text-lux-champagne underline decoration-lux-line underline-offset-4 transition-colors hover:text-lux-champagne-soft hover:decoration-lux-champagne ${FOCUS} ${className}`}
    {...rest}
  />
);

/* ── Inputs ─────────────────────────────────────────────────────────── */

export const FieldLabel: React.FC<{ htmlFor?: string; children: React.ReactNode; as?: 'label' | 'span' | 'legend' }> = ({
  htmlFor,
  children,
  as = 'label',
}) => {
  const cls = 'font-lux-label text-[12px] text-lux-taupe';
  if (as === 'label') return <label htmlFor={htmlFor} className={cls}>{children}</label>;
  if (as === 'legend') return <legend className={`mb-3 ${cls}`}>{children}</legend>;
  return <span className={cls}>{children}</span>;
};

export const Field: React.FC<{
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, htmlFor, hint, children }) => (
  <div className="flex flex-col gap-2.5">
    <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
    {children}
    {hint && <p className="text-[13px] text-lux-taupe">{hint}</p>}
  </div>
);

/** Underline input: no box, one hairline that turns champagne on focus. */
export const TextInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(({ invalid, className = '', ...rest }, ref) => (
  <input
    ref={ref}
    aria-invalid={invalid || undefined}
    className={`h-12 w-full border-0 border-b bg-transparent px-0 text-[17px] text-lux-ivory caret-lux-champagne outline-none transition-colors placeholder:text-lux-taupe placeholder:opacity-60 focus:border-lux-champagne ${
      invalid ? 'border-lux-garnet-light' : 'border-lux-line'
    } ${className}`}
    {...rest}
  />
));
TextInput.displayName = 'TextInput';

export const Checkbox: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  id: string;
  /** Shown under the box, which turns red, until it is ticked. */
  error?: string;
}> = ({ checked, onChange, children, id, error }) => (
  <>
  <label
    htmlFor={id}
    className={`flex cursor-pointer items-start gap-4 border p-4 transition-colors duration-300 ${
      error ? 'border-lux-garnet-light bg-lux-oxblood' : checked ? 'border-lux-champagne' : 'border-lux-line-soft hover:border-lux-line'
    }`}
  >
    <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span
      aria-hidden="true"
      className={`mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lux-champagne ${
        checked ? 'border-lux-champagne bg-lux-champagne' : error ? 'border-lux-garnet-light' : 'border-lux-taupe'
      }`}
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="h-3 w-3 text-lux-onyx">
          <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </span>
    <span className="text-[14px] leading-relaxed text-lux-ivory">{children}</span>
  </label>
  {error && (
    <p id={`${id}-error`} role="alert" className="mt-2.5 text-[13px] text-lux-garnet-light">
      {error}
    </p>
  )}
  </>
);

export const Chip: React.FC<{ selected: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }> = ({
  selected,
  onClick,
  children,
  disabled,
}) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onClick}
    className={`h-10 border px-4 text-[14px] transition-colors duration-300 disabled:opacity-35 ${FOCUS} ${
      selected
        ? 'border-lux-champagne bg-lux-oxblood text-lux-champagne-soft'
        : 'border-lux-line-soft text-lux-ivory hover:border-lux-line'
    }`}
  >
    {children}
  </button>
);

/* ── Feedback ───────────────────────────────────────────────────────── */

/** A quiet note in the page. Errors don't go here: use showError (components/common/ErrorToast). */
export const Banner: React.FC<{ children: React.ReactNode; icon?: React.ReactNode }> = ({ children, icon }) => (
  <div role="status" className="flex items-start gap-3 border-l-2 border-lux-champagne bg-lux-surface py-3 pl-4 pr-3 text-[14px] leading-relaxed text-lux-ivory">
    {icon && <span className="mt-0.5 shrink-0 text-lux-champagne">{icon}</span>}
    <div>{children}</div>
  </div>
);

export type TagTone = 'gold' | 'garnet' | 'neutral';

export const Tag: React.FC<{ tone: TagTone; children: React.ReactNode }> = ({ tone, children }) => {
  const map: Record<TagTone, string> = {
    gold: 'border-lux-champagne text-lux-champagne',
    garnet: 'border-lux-garnet bg-lux-garnet text-lux-ivory',
    neutral: 'border-lux-line-soft text-lux-taupe',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-lux-label text-[12px] ${map[tone]}`}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`border border-lux-line-soft bg-lux-surface p-6 ${className}`}>{children}</div>
);

/** Icon in a thin double ring, used on status / dead-end screens. */
export const StatusIcon: React.FC<{ tone?: 'gold' | 'garnet' | 'neutral'; children: React.ReactNode }> = ({
  tone = 'gold',
  children,
}) => {
  const map = {
    gold: 'border-lux-champagne text-lux-champagne',
    garnet: 'border-lux-garnet-light text-lux-garnet-light',
    neutral: 'border-lux-taupe text-lux-taupe',
  };
  return (
    <div className={`mb-10 grid h-[5.5rem] w-[5.5rem] place-items-center rounded-full border p-1.5 ${map[tone]}`}>
      <div className="grid h-full w-full place-items-center rounded-full ring-1 ring-inset ring-lux-line">
        {children}
      </div>
    </div>
  );
};

/** Circular champagne monogram seal, the decorative mark on intro and welcome screens. */
export const Seal: React.FC<{ className?: string; label?: string }> = ({ className = '', label = 'Members only · Verified · 18+ ·' }) => {
  const id = React.useId();
  return (
    <div aria-hidden="true" className={`relative grid h-36 w-36 place-items-center ${className}`}>
      <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full text-lux-champagne motion-safe:animate-[luxSpin_40s_linear_infinite]">
        <defs>
          <path id={id} d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
        </defs>
        <circle cx="80" cy="80" r="78" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <circle cx="80" cy="80" r="48" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        <text fill="currentColor" textLength="386" lengthAdjust="spacing" style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 8.6 }}>
          <textPath href={`#${id}`}>{`${label.toUpperCase()} ${label.toUpperCase()}`}</textPath>
        </text>
      </svg>
      <span className="font-lux-display text-5xl italic text-lux-champagne">B</span>
      <style>{`@keyframes luxSpin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};
