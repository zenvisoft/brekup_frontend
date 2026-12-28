/**
 * Onboarding UI primitives. Presentational only, styled with the brk palette.
 */
import React from 'react';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

/* ── Layout ─────────────────────────────────────────────────────────── */

/**
 * Page layout.
 * - Below `lg`: single column, form fills the screen, actions pinned to the bottom.
 * - `lg` and up: split screen. `hero` on the left (sticky), form vertically centered on the right.
 */
export const OnboardingShell: React.FC<{ hero?: React.ReactNode; children: React.ReactNode }> = ({ hero, children }) => (
  <div className="min-h-dvh bg-brk-bg-ink text-brk-text-cream font-body antialiased selection:bg-brk-lime-300 selection:text-brk-bg-ink lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
    {hero}
    <main className="flex min-h-dvh flex-col lg:justify-center lg:border-l lg:border-brk-line-chrome">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] lg:max-w-[30rem] lg:flex-none lg:px-10 lg:py-16">
        {children}
      </div>
    </main>
  </div>
);

export const StepHeader: React.FC<{
  onBack?: () => void;
  step?: number;
  totalSteps?: number;
  right?: React.ReactNode;
}> = ({ onBack, step, totalSteps, right }) => (
  <header className="flex flex-col gap-4 pb-6">
    <div className="flex h-10 items-center justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="-ml-2 grid h-10 w-10 place-items-center rounded-full text-brk-text-smoke transition hover:bg-brk-bg-booth hover:text-brk-text-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brk-cobalt-400"
        >
          <ArrowLeft size={20} />
        </button>
      ) : (
        // On desktop the logo lives in the hero panel.
        <span className="font-display text-sm font-extrabold tracking-tight lg:invisible">brekup.com</span>
      )}
      {step && totalSteps ? (
        <span className="font-mono text-xs text-brk-text-smoke">
          {String(step).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
        </span>
      ) : (
        right
      )}
    </div>
    {step && totalSteps ? (
      <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={totalSteps} aria-valuenow={step}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i < step ? 'bg-brk-cherry-500' : 'bg-brk-bg-vinyl'}`}
          />
        ))}
      </div>
    ) : null}
  </header>
);

export const ScreenTitle: React.FC<{ eyebrow?: string; title: React.ReactNode; subtitle?: React.ReactNode }> = ({
  eyebrow,
  title,
  subtitle,
}) => (
  <div className="flex flex-col gap-3 pb-8">
    {eyebrow && (
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brk-lime-300">{eyebrow}</span>
    )}
    <h1 className="font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight">{title}</h1>
    {subtitle && <p className="text-[15px] leading-relaxed text-brk-text-smoke">{subtitle}</p>}
  </div>
);

/** Serif italic accent for headlines, e.g. <Accent>three minutes</Accent>. */
export const Accent: React.FC<{ children: React.ReactNode; color?: 'cherry' | 'lime' | 'amber' | 'cobalt' }> = ({
  children,
  color = 'cherry',
}) => {
  const map = {
    cherry: 'text-brk-cherry-400',
    lime: 'text-brk-lime-300',
    amber: 'text-brk-amber-400',
    cobalt: 'text-brk-cobalt-300',
  };
  return <span className={`font-editorial-serif font-normal italic ${map[color]}`}>{children}</span>;
};

/** Pins actions to the bottom on mobile; sits right under the content on desktop. */
export const BottomActions: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mt-auto flex flex-col gap-3 pt-8 lg:mt-0 lg:pt-10">{children}</div>
);

/* ── Buttons ────────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'lime';

/*
 * Neubrutalism, playful edition:
 * - No border. A hard, unblurred shadow in a contrasting palette color sits underneath.
 * - Hover: the button hops up with a slight tilt and its shadow grows (springy easing).
 * - Press: it squashes down into its shadow, which disappears.
 * - Primary / lime buttons get a trailing arrow that nudges forward on hover.
 * - Disabled buttons lie flat: no shadow, no motion.
 */
const SHADOW: Record<Exclude<ButtonVariant, 'ghost'>, string> = {
  // Cherry button → cobalt shadow
  primary: 'shadow-[0_5px_0_0_var(--brk-lime-400)] hover:shadow-[3px_8px_0_0_var(--brk-lime-400)]',
  // Lime button → cherry shadow
  lime: 'shadow-[0_5px_0_0_var(--brk-cherry-500)] hover:shadow-[3px_8px_0_0_var(--brk-cherry-500)]',
  // Dark button → cherry shadow (as in the reference)
  secondary: 'shadow-[0_5px_0_0_var(--brk-cherry-500)] hover:shadow-[3px_8px_0_0_var(--brk-cherry-500)]',
};

const MOTION =
  'transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ' +
  'hover:-translate-y-[3px] hover:-rotate-1 ' +
  'active:translate-y-[5px] active:rotate-0 active:scale-[0.98] active:shadow-none active:duration-75 ' +
  'disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:rotate-0 disabled:hover:shadow-none disabled:active:translate-y-0 disabled:active:scale-100 ' +
  'motion-reduce:transform-none motion-reduce:hover:transform-none';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    loading?: boolean;
    icon?: React.ReactNode;
    /** Trailing arrow. Defaults to on for primary and lime buttons. */
    arrow?: boolean;
  }
> = ({ variant = 'primary', loading, icon, arrow, children, className = '', disabled, ...rest }) => {
  const styles: Record<ButtonVariant, string> = {
    primary: 'bg-brk-cherry-500 text-brk-cherry-950 hover:bg-brk-cherry-600 disabled:bg-brk-bg-vinyl disabled:text-brk-text-ash',
    lime: 'bg-brk-lime-300 text-brk-lime-950 hover:bg-brk-lime-200 disabled:bg-brk-bg-vinyl disabled:text-brk-text-ash',
    secondary: 'bg-brk-bg-booth text-brk-text-cream hover:bg-brk-bg-vinyl disabled:text-brk-text-ash',
    ghost: 'transition-colors text-brk-text-smoke hover:text-brk-text-cream disabled:text-brk-text-ash',
  };
  const brutal = variant === 'ghost' ? '' : `${SHADOW[variant]} ${MOTION}`;
  const showArrow = (arrow ?? (variant === 'primary' || variant === 'lime')) && !loading;

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`group flex h-14 w-full items-center justify-center gap-2 rounded-full px-6 font-display text-[15px] font-bold disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brk-cobalt-400 ${styles[variant]} ${brutal} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={18} className="animate-spin" /> : icon}
      {children}
      {showArrow && (
        <ArrowRight
          size={18}
          strokeWidth={2.5}
          aria-hidden="true"
          className="transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1 group-disabled:translate-x-0 motion-reduce:transform-none"
        />
      )}
    </button>
  );
};

export const TextLink: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...rest }) => (
  <button
    type="button"
    className={`text-sm font-semibold text-brk-cobalt-300 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brk-cobalt-400 ${className}`}
    {...rest}
  />
);

/* ── Inputs ─────────────────────────────────────────────────────────── */

export const Field: React.FC<{
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, htmlFor, hint, error, children }) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={htmlFor} className="font-mono text-[11px] uppercase tracking-[0.12em] text-brk-text-smoke">
      {label}
    </label>
    {children}
    {error ? (
      <p role="alert" className="text-sm text-brk-cherry-400">
        {error}
      </p>
    ) : hint ? (
      <p className="text-sm text-brk-text-ash">{hint}</p>
    ) : null}
  </div>
);

export const TextInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(({ invalid, className = '', ...rest }, ref) => (
  <input
    ref={ref}
    aria-invalid={invalid || undefined}
    className={`h-14 w-full rounded-2xl border bg-brk-bg-booth px-4 text-[16px] text-brk-text-cream placeholder:text-brk-text-ash outline-none transition focus:border-brk-cobalt-400 ${
      invalid ? 'border-brk-cherry-500' : 'border-brk-line-chrome'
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
}> = ({ checked, onChange, children, id }) => (
  <label
    htmlFor={id}
    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
      checked ? 'border-brk-cherry-500 bg-brk-bg-booth' : 'border-brk-line-chrome hover:bg-brk-bg-booth'
    }`}
  >
    <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span
      aria-hidden="true"
      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brk-cobalt-400 ${
        checked ? 'border-brk-cherry-500 bg-brk-cherry-500' : 'border-brk-neutral-600'
      }`}
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="h-3 w-3 text-brk-cherry-950">
          <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </span>
    <span className="text-[14px] leading-relaxed text-brk-text-cream">{children}</span>
  </label>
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
    className={`h-10 rounded-full border px-4 text-sm font-semibold transition disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brk-cobalt-400 ${
      selected
        ? 'border-brk-lime-300 bg-brk-lime-300 text-brk-lime-950'
        : 'border-brk-line-chrome bg-brk-bg-booth text-brk-text-cream hover:border-brk-neutral-600'
    }`}
  >
    {children}
  </button>
);

/* ── Feedback ───────────────────────────────────────────────────────── */

export const Banner: React.FC<{ tone: 'error' | 'success' | 'warning' | 'info'; children: React.ReactNode; icon?: React.ReactNode }> = ({
  tone,
  children,
  icon,
}) => {
  const map = {
    error: 'border-brk-cherry-700 bg-brk-cherry-950 text-brk-cherry-100',
    success: 'border-brk-lime-800 bg-brk-lime-950 text-brk-lime-100',
    warning: 'border-brk-amber-800 bg-brk-amber-950 text-brk-amber-100',
    info: 'border-brk-cobalt-800 bg-brk-cobalt-950 text-brk-cobalt-100',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed ${map[tone]}`}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div>{children}</div>
    </div>
  );
};

export const Tag: React.FC<{ tone: 'lime' | 'amber' | 'cherry' | 'cobalt' | 'neutral'; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  const map = {
    lime: 'bg-brk-lime-300 text-brk-lime-950',
    amber: 'bg-brk-amber-400 text-brk-amber-950',
    cherry: 'bg-brk-cherry-500 text-brk-cherry-950',
    cobalt: 'bg-brk-cobalt-500 text-brk-cobalt-50',
    neutral: 'bg-brk-bg-vinyl text-brk-text-smoke',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${map[tone]}`}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-3xl border border-brk-line-chrome bg-brk-bg-booth p-5 ${className}`}>{children}</div>
);

/** Big icon disc used on status / dead-end screens. */
export const StatusIcon: React.FC<{ tone: 'cherry' | 'lime' | 'amber' | 'cobalt' | 'neutral'; children: React.ReactNode }> = ({
  tone,
  children,
}) => {
  const map = {
    cherry: 'bg-brk-cherry-950 text-brk-cherry-400 ring-brk-cherry-800',
    lime: 'bg-brk-lime-950 text-brk-lime-300 ring-brk-lime-800',
    amber: 'bg-brk-amber-950 text-brk-amber-400 ring-brk-amber-800',
    cobalt: 'bg-brk-cobalt-950 text-brk-cobalt-300 ring-brk-cobalt-800',
    neutral: 'bg-brk-bg-booth text-brk-text-smoke ring-brk-line-chrome',
  };
  return <div className={`mb-8 grid h-20 w-20 place-items-center rounded-full ring-1 ${map[tone]}`}>{children}</div>;
};
