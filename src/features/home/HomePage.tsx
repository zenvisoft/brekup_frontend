/**
 * Home: where members land after onboarding (and after sign-in).
 *  - Hero: live count, "What's your frequency tonight?", greeting.
 *  - Glass panel pinned to the bottom: Vibe knob (left) with the current mood,
 *    and Start matching on the right.
 * Rendered inside <AppShell bleed>, which provides the nav and background.
 */
import React, { useRef, useState } from 'react';
import { BatteryLow, Coffee, Shuffle, Zap } from 'lucide-react';
import { VibeKnob, zoneFor } from '../vibe/VibeKnob';
import { Accent, Button } from '../onboarding/components/ui';
import { VibeBackdrop } from './VibeBackdrop';
import { GlassHumpPanel } from './GlassHumpPanel';

export interface HomePageProps {
  displayName?: string;
  /** Knob position to start from (e.g. the last one used when coming back from a call). */
  initialVibe?: number;
  onStartMatching: (vibe: number) => void;
}

/** Length of the slide-down exit before the call page takes over. */
const LEAVE_MS = 650;

const ZONE_ICON = { cobalt: BatteryLow, lime: Coffee, cherry: Zap } as const;

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
};

export const HomePage: React.FC<HomePageProps> = ({ displayName, initialVibe = 50, onStartMatching }) => {
  // TODO(backend): load the member's saved vibe (GET /me) and save on change (PUT /me/vibe { value }).
  const [vibe, setVibe] = useState(initialVibe);
  // TODO(backend): live count of members online (GET /lounge/stats or a websocket).
  const onlineCount = 128;

  const zone = zoneFor(vibe);
  const ZoneIcon = ZONE_ICON[zone.color as keyof typeof ZONE_ICON] ?? Coffee;
  const panelRef = useRef<HTMLElement>(null);
  const humpRef = useRef<HTMLDivElement>(null);
  const firstName = displayName?.trim().split(/\s+/)[0];

  // Start matching: the glass panel slides down off-screen and the hero fades up, then we hand over
  // to the call page. The parent navigates in onStartMatching.
  const [leaving, setLeaving] = useState(false);
  const startMatching = () => {
    if (leaving) return;
    setLeaving(true);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => onStartMatching(vibe), reduce ? 0 : LEAVE_MS);
  };

  return (
    // overflow-hidden: the panel slides below the fold on exit; without clipping, the page would grow
    // for a moment and flash a scrollbar.
    <div className="flex flex-1 flex-col overflow-hidden">
      <VibeBackdrop value={vibe} />

      {/* Exit: fade everything (nav included) to the call page's background, so the hand-over is seamless */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] bg-brk-bg-ink"
        style={{
          opacity: leaving ? 1 : 0,
          transition: leaving ? `opacity ${LEAVE_MS * 0.6}ms ease-in ${LEAVE_MS * 0.4}ms` : 'none',
        }}
      />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div
        className="relative mx-auto w-full max-w-6xl px-5 transition-[opacity,transform] duration-500 ease-in sm:px-8"
        style={leaving ? { opacity: 0, transform: 'translateY(-16px)' } : undefined}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-brk-text-smoke backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brk-lime-300 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brk-lime-300" />
              </span>
              <span>
                <span className="font-bold tabular-nums text-brk-text-cream">{onlineCount.toLocaleString()}</span> people in the lounge
              </span>
            </span>
            <h1 className="mt-4 font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.25rem]">
              What’s your <Accent color="lime">frequency</Accent> tonight?
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-brk-text-smoke sm:text-base">
              Dial into your mood. We’ll find a real person on the same wavelength. No swiping. No audition.
            </p>
          </div>
         
        </div>
      </div>

      <div className="min-h-0 flex-1" />

      {/* ── Glass panel: only as tall as its content, pinned to the bottom ── */}
      <section
        ref={panelRef}
        aria-label="Vibe dial"
        className="relative mt-44 pb-[max(1.75rem,env(safe-area-inset-bottom))]"
        // Slides with `top`, not `transform`: a transformed ancestor makes Chrome drop the glass's
        // backdrop blur for the whole animation. The page root clips it, so no scrollbar appears.
        style={{
          top: leaving ? '100vh' : 0,
          transition: `top ${LEAVE_MS}ms cubic-bezier(0.55, 0, 0.75, 0)`,
        }}
      >
        <GlassHumpPanel panelRef={panelRef} humpRef={humpRef} />

        {/* Knob + mood on the left (under the hero text); Start matching on the right. Stacked on phones. */}
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="flex w-[min(74vw,320px)] flex-col items-center self-center sm:self-start">
            <div ref={humpRef} className="relative -mb-[calc(min(74vw,320px)*0.1)] -mt-[min(34vw,140px)] w-[min(74vw,320px)]">
              <VibeKnob value={vibe} onChange={setVibe} />
              {/* Arc end labels */}
              <span className="absolute bottom-[6%] left-0 hidden -translate-x-[25%] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs text-brk-text-smoke backdrop-blur-md sm:flex">
                <BatteryLow size={13} className="text-brk-cobalt-300" /> Low battery
              </span>
              <span className="absolute bottom-[6%] right-0 hidden translate-x-[25%] items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs text-brk-text-smoke backdrop-blur-md sm:flex">
                <Zap size={13} className="text-brk-cherry-400" /> Chaotic energy
              </span>
            </div>

            <div className="relative mt-1 flex flex-col items-center gap-1 text-center">
              <span className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-brk-text-cream">
                <ZoneIcon size={18} />
                {zone.label}
              </span>
              <span className="text-[13px] text-brk-text-smoke" aria-live="polite">
                {zone.tagline}
              </span>
            </div>
          </div>

          <div className="flex w-full max-w-xs flex-col items-center gap-2">
            <Button onClick={startMatching} icon={<Shuffle size={18} />} arrow={false}>
              Start matching
            </Button>
            <span className="text-xs text-brk-text-cream">Live in under 60 seconds. That’s the idea.</span>
          </div>
        </div>
      </section>
    </div>
  );
};
