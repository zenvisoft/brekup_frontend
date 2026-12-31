/**
 * Home: where members land after onboarding (and after sign-in). Luxury theme ("Garnet and champagne").
 *  - Hero: greeting + live count, "What's your frequency tonight?".
 *  - Smoky onyx panel pinned to the bottom, edged with a champagne hairline: Vibe knob (left) with the
 *    current mood, and Start matching on the right.
 * Rendered inside <AppShell bleed lux>, which provides the nav and background.
 */
import React, { useEffect, useRef, useState } from 'react';
import { BatteryLow, Coffee, Zap } from 'lucide-react';
import { WordSwap } from '../../components/common/WordSwap';
import { http } from '../../services/api';
import { useSession } from '../../services/session';
import type { DebatePrompt } from '../../types';
import { VibeKnob, zoneFor } from '../vibe/VibeKnob';
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';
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

/**
 * Width of the dial. Phones: whatever height is left once the text and button have their share, so
 * nothing sits under the browser's own toolbar. svh = the screen height with that toolbar showing.
 * 396px = everything on the phone layout except the dial; update it if the spacing there changes.
 */
const DIAL_SIZE = '[--dial:min(74vw,320px)] max-sm:[--dial:clamp(140px,calc((100svh-396px)/0.97),min(74vw,320px))]';

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

/** Small champagne diamond that breathes slowly: the "live" marker. */
const LiveDiamond: React.FC = () => (
  <span aria-hidden="true" className="relative grid h-3 w-3 place-items-center">
    <span className="absolute h-2 w-2 rotate-45 border border-lux-champagne motion-safe:animate-[luxBreathe_2.8s_ease-in-out_infinite]" />
    <span className="h-1 w-1 rotate-45 bg-lux-champagne" />
    <style>{`@keyframes luxBreathe{0%,100%{transform:rotate(45deg) scale(1);opacity:.9}50%{transform:rotate(45deg) scale(1.9);opacity:0}}`}</style>
  </span>
);

/** Debate questions drifting past, over and over. Decoration: screen readers skip it. */
const DebateTicker: React.FC<{ debates: DebatePrompt[]; className: string }> = ({ debates, className }) =>
  debates.length > 0 ? (
    <div
      aria-hidden="true"
      className={`overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] ${className}`}
    >
      <div className="lux-marquee" style={{ ['--lux-loop' as string]: `${debates.length * 7}s` }}>
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {debates.map((d) => (
              <span key={d.id} className="flex items-center whitespace-nowrap font-lux-display text-[17px] italic text-lux-ivory sm:text-[19px]">
                <span className="mx-6 h-1.5 w-1.5 rotate-45 bg-lux-champagne" />
                {d.question}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  ) : null;

export const HomePage: React.FC<HomePageProps> = ({ displayName, initialVibe = 50, onStartMatching }) => {
  const [vibe, setVibe] = useState(initialVibe);
  const { online, update } = useSession();
  /** Remembered for next time; not worth an error message if it fails. */
  const saveVibe = (value: number) => {
    update((m) => ({ ...m, vibe: value }));
    http.put('/me/vibe', { value }).catch(() => {});
  };

  const [debates, setDebates] = useState<DebatePrompt[]>([]);
  useEffect(() => {
    http.get<DebatePrompt[]>('/debates').then((all) => setDebates(all.slice(0, 12))).catch(() => {}); // decoration only
  }, []);

  const zone = zoneFor(vibe);
  const ZoneIcon = ZONE_ICON[zone.color as keyof typeof ZONE_ICON] ?? Coffee;
  const panelRef = useRef<HTMLElement>(null);
  const humpRef = useRef<HTMLDivElement>(null);
  const firstName = displayName?.trim().split(/\s+/)[0];

  // Start matching: the panel slides down off-screen and the hero fades up, then we hand over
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
    <div className="flex flex-1 flex-col overflow-hidden max-sm:-mt-4">
      <VibeBackdrop value={vibe} variant="lux" />

      {/* Exit: fade everything (nav included) to the call page's background, so the hand-over is seamless */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] bg-lux-onyx"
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
        <div className="lux-step max-w-2xl" style={{ ['--lux-from' as string]: '-28px' }}>
          <Eyebrow>
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </Eyebrow>
          {/* Phones: sized so "What’s tonight’s" stays on one line. */}
          <h1 className="mt-3 lux-title max-sm:!text-[min(8vw,2.1rem)] sm:mt-5">
            What’s tonight’s
            <br />
            <Accent>
              <WordSwap words={['frequency?', 'mood?', 'hot take?', 'damage?', 'plot twist?']} />
            </Accent>
          </h1>
          {/* Phones: skip the intro line so the headline, count and dial have room to breathe. */}
          <p className="mt-5 hidden max-w-md text-base leading-relaxed text-lux-taupe sm:block">
            Dial into your mood. We’ll find a real person on the same wavelength. No swiping. No audition.
          </p>
          <p className="mt-3 flex items-center gap-3 font-lux-label text-[11px] text-lux-taupe sm:mt-5 sm:text-[12px]">
            <LiveDiamond />
            <span>
              <span className="tabular-nums text-lux-ivory">{online?.toLocaleString() ?? '…'}</span> {online === 1 ? 'member' : 'members'} in the lounge
            </span>
          </p>
        </div>
      </div>

      {/* What people argue about in here, drifting by. Wide screens have room for it beside the dial. */}
      <DebateTicker debates={debates} className={`relative mt-9 transition-opacity duration-500 lg:hidden [@media(max-height:700px)]:hidden max-sm:[@media(max-height:779px)]:hidden ${leaving ? 'opacity-0' : ''}`} />

      <div className="min-h-0 flex-1" />

      {/* ── Panel: only as tall as its content, pinned to the bottom ── */}
      <section
        ref={panelRef}
        aria-label="Vibe dial"
        className={`relative mt-44 pb-[max(1.75rem,env(safe-area-inset-bottom))] max-sm:mt-[calc(var(--dial)*0.51+24px)] max-sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] ${DIAL_SIZE}`}
        // Slides with `top`, not `transform`: a transformed ancestor makes Chrome drop the glass's
        // backdrop blur for the whole animation. The page root clips it, so no scrollbar appears.
        style={{
          top: leaving ? '100vh' : 0,
          transition: `top ${LEAVE_MS}ms cubic-bezier(0.55, 0, 0.75, 0)`,
        }}
      >
        <GlassHumpPanel panelRef={panelRef} humpRef={humpRef} variant="lux" />
        <DebateTicker debates={debates} className="absolute -top-14 right-0 hidden lg:left-[calc(max(0px,(100vw-72rem)/2)+25rem)] lg:block" />

        {/* Knob + mood on the left (under the hero text); Start matching on the right. Stacked on phones. */}
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-5 px-5 sm:flex-row sm:items-end sm:justify-between sm:gap-7 sm:px-8">
          <div className="flex w-full flex-col items-center self-center sm:w-[--dial] sm:self-start">
            <div ref={humpRef} className="relative -mb-[calc(var(--dial)*0.1)] -mt-[calc(var(--dial)*0.44)] w-[--dial] sm:-mt-[min(34vw,140px)]">
              <VibeKnob value={vibe} onChange={setVibe} onCommit={saveVibe} variant="lux" />
              {/* Arc end labels */}
              <span className="absolute bottom-[6%] left-0 hidden -translate-x-[30%] items-center gap-2 font-lux-label text-[12px] text-lux-taupe sm:flex">
                <BatteryLow size={13} strokeWidth={1.5} /> Low battery
              </span>
              <span className="absolute bottom-[6%] right-0 hidden translate-x-[30%] items-center gap-2 font-lux-label text-[12px] text-lux-taupe sm:flex">
                <Zap size={13} strokeWidth={1.5} /> Chaotic energy
              </span>
            </div>

            <div key={zone.label} className="lux-rise relative mt-3 flex sm:mt-6 flex-col items-center gap-2 text-center">
              <span className="flex items-center gap-2.5 font-lux-display text-[1.45rem] italic leading-none text-lux-champagne sm:text-[1.6rem]">
                <ZoneIcon size={18} strokeWidth={1.25} />
                {zone.label}
              </span>
              <span className="text-[13px] text-lux-taupe" aria-live="polite">
                {zone.tagline}
              </span>
            </div>
          </div>

          <div className="flex w-full max-w-xs flex-col items-center gap-3">
            <Button onClick={startMatching} className="lux-pulse">Start matching</Button>
            <span className="hidden font-lux-label text-[12px] text-lux-taupe sm:inline">Live in under 60 seconds</span>
          </div>
        </div>
      </section>
    </div>
  );
};
