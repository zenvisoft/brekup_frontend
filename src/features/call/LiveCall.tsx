/**
 * Live call. Two layouts, picked by screen width:
 *  - Larger screens (1024px+): three columns. The match's video, the Playground in the middle with the
 *    call controls floating under it, and your own camera.
 *  - Phones: like a WhatsApp video call. The match's video fills the screen, your camera floats in a small
 *    tile you can drag to any corner, round controls sit at the bottom, and the Playground opens as a
 *    bottom sheet (90% of the screen). It stays mounted while closed, so a half-played round survives.
 *
 * The match's video is their photo for now; your own tile shows your camera if the browser allows it.
 */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Flag, Mic, MicOff, PhoneOff, ScanFace, ScreenShare, Sparkles, VolumeX, X } from 'lucide-react';
import { Person } from './CardStack';
import { Playground } from './Playground';
import { ReportDialog } from './ReportDialog';
import { BreakupCertificate, Debate } from './BreakupCertificate';
import { KeepInTouch } from './KeepInTouch';

/** Your camera while `on`; stops the tracks (camera light off) when turned off or on leaving. */
const useCamera = (on: boolean) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!on || !navigator.mediaDevices?.getUserMedia) {
      if (!navigator.mediaDevices?.getUserMedia) setFailed(true);
      return;
    }
    let cancelled = false;
    let current: MediaStream | null = null;
    // TODO(backend): the call SDK will own the local tracks (with audio); this is a preview only.
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        current = s;
        setStream(s);
        setFailed(false);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      current?.getTracks().forEach((t) => t.stop());
      setStream(null);
    };
  }, [on]);

  return { stream, failed };
};

const useElapsed = () => {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  return {
    sec,
    label: `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`,
  };
};

export interface LiveCallProps {
  person: Person;
  /** The match's video tile. */
  remoteRef: React.Ref<HTMLDivElement>;
  /** True while the call is still being revealed (holds off the photo's breathing motion). */
  entering: boolean;
  onSkip: () => void;
  onEnd: () => void;
}

/** Round call button (WhatsApp-style), hairline ring. Active (e.g. muted) fills champagne. */
const RoundButton: React.FC<{
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}> = ({ label, onClick, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    aria-pressed={active}
    className={`grid h-12 w-12 place-items-center rounded-full border transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne sm:h-14 sm:w-14 ${
      active ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line text-lux-ivory hover:border-lux-champagne hover:text-lux-champagne'
    }`}
  >
    {children}
  </button>
);

/** Small diamond that pulses, the "live" / recording marker. */
const LiveMark: React.FC<{ size?: number }> = ({ size = 7 }) => (
  <span
    aria-hidden="true"
    className="inline-block rotate-45 bg-lux-garnet-light"
    style={{ width: size, height: size, animation: 'brkLivePulse 1.6s ease-in-out infinite' }}
  />
);

type Corner = 'tl' | 'tr' | 'bl' | 'br';

/**
 * Your own camera as a small floating tile over their video, like a phone call.
 * Drag it anywhere and it settles in the nearest corner; arrow keys move it between corners.
 * It stays clear of the name at the top and the controls at the bottom.
 */
const SelfTile: React.FC<{
  stream: MediaStream | null;
  failed: boolean;
  muted: boolean;
  faceStyle: React.CSSProperties;
  boundsRef: React.RefObject<HTMLElement>;
  style?: React.CSSProperties;
}> = ({ stream, failed, muted, faceStyle, boundsRef, style }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [corner, setCorner] = useState<Corner>('br');
  const [box, setBox] = useState({ W: 0, H: 0, w: 0, h: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  // Latest drag position, read on release: a quick flick can release before React has re-rendered.
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  // Track the stage and tile sizes (the stage narrows when the Playground drawer opens).
  useLayoutEffect(() => {
    const b = boundsRef.current;
    const t = ref.current;
    if (!b || !t) return;
    const measure = () => setBox({ W: b.clientWidth, H: b.clientHeight, w: t.offsetWidth, h: t.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    ro.observe(t);
    return () => ro.disconnect();
  }, [boundsRef]);

  const wide = box.W >= 640;
  const SIDE = wide ? 28 : 16;
  const TOP = wide ? 160 : 132; // below the name block
  const BOTTOM = wide ? 132 : 112; // above the controls
  const at = (c: Corner) => ({
    x: c[1] === 'l' ? SIDE : box.W - box.w - SIDE,
    y: c[0] === 't' ? TOP : box.H - box.h - BOTTOM,
  });
  const pos = drag ?? at(corner);
  // Hidden until the stage has a real size, and no slide on the first placement, so the tile never flashes in the wrong spot.
  const measured = box.W > 0 && box.H > 0;
  const placed = useRef(false);
  const firstPlacement = measured && !placed.current;
  useEffect(() => {
    if (measured) placed.current = true;
  }, [measured]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const x = Math.min(Math.max(s.x + e.clientX - s.px, 0), box.W - box.w);
    const y = Math.min(Math.max(s.y + e.clientY - s.py, 0), box.H - box.h);
    dragRef.current = { x, y };
    setDrag({ x, y });
  };
  const onPointerUp = () => {
    start.current = null;
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return; // a tap, not a drag
    const cx = d.x + box.w / 2;
    const cy = d.y + box.h / 2;
    setCorner(`${cy < box.H / 2 ? 't' : 'b'}${cx < box.W / 2 ? 'l' : 'r'}` as Corner);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const move: Record<string, (c: Corner) => Corner> = {
      ArrowLeft: (c) => `${c[0]}l` as Corner,
      ArrowRight: (c) => `${c[0]}r` as Corner,
      ArrowUp: (c) => `t${c[1]}` as Corner,
      ArrowDown: (c) => `b${c[1]}` as Corner,
    };
    if (!move[e.key]) return;
    e.preventDefault();
    setCorner(move[e.key]);
  };

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label="Your camera. Drag it, or use the arrow keys, to move it to another corner."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="absolute z-10 aspect-[3/4] w-[30vw] max-w-[128px] cursor-grab touch-none select-none overflow-hidden border border-lux-champagne bg-lux-surface shadow-[0_24px_44px_-16px_rgba(0,0,0,0.95)] active:cursor-grabbing focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne sm:max-w-none sm:w-[168px] lg:w-[188px]"
      style={{
        ...style,
        left: pos.x,
        top: pos.y,
        visibility: measured ? 'visible' : 'hidden',
        transition: drag || firstPlacement ? 'none' : 'left 450ms cubic-bezier(0.22,1,0.36,1), top 450ms cubic-bezier(0.22,1,0.36,1)',
      }}
    >
      {stream ? (
        <video
          autoPlay
          muted
          playsInline
          ref={(el) => {
            if (el && el.srcObject !== stream) el.srcObject = stream;
          }}
          className="pointer-events-none h-full w-full object-cover"
          style={{ transform: 'scaleX(-1)', ...faceStyle }}
        />
      ) : (
        <div className="grid h-full w-full place-items-center px-2 text-center">
          <div className="flex flex-col items-center gap-2.5">
            <div className="grid h-12 w-12 place-items-center rounded-full border border-lux-champagne bg-lux-oxblood font-lux-display text-[17px] italic text-lux-champagne sm:h-14 sm:w-14">
              You
            </div>
            <span className="font-lux-label text-[11px] leading-tight text-lux-taupe">{failed ? 'Camera off' : 'Starting…'}</span>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-1.5 border border-lux-line" />
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-1.5 font-lux-label text-[11px] text-lux-ivory">
        You {muted && <MicOff size={12} strokeWidth={1.5} className="text-lux-garnet-light" />}
      </div>
    </div>
  );
};

/** Square hairline control for the desktop call bar. Active (e.g. muted) fills champagne. */
const SquareButton: React.FC<{
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}> = ({ label, onClick, active, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    aria-pressed={active}
    className={`grid h-12 w-12 place-items-center border transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
      active ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line-soft text-lux-ivory hover:border-lux-champagne hover:text-lux-champagne'
    }`}
  >
    {children}
  </button>
);

/** True on larger screens (1024px+), where the call uses the three-column layout. */
const WIDE = '(min-width: 1024px)';
const useWide = () => {
  const [wide, setWide] = useState(() => window.matchMedia?.(WIDE).matches ?? true);
  useEffect(() => {
    const mq = window.matchMedia?.(WIDE);
    if (!mq) return;
    const onChange = () => setWide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return wide;
};

export const LiveCall: React.FC<LiveCallProps> = ({ person, remoteRef, entering, onSkip, onEnd }) => {
  const [muted, setMuted] = useState(false);
  // Report popup, plus the protections it turns on while you decide (your device only).
  const [reportOpen, setReportOpen] = useState(false);
  const [blurFaces, setBlurFaces] = useState(false);
  const [muteAudio, setMuteAudio] = useState(false);
  const openReport = () => {
    setBlurFaces(true);
    setMuteAudio(true); // TODO(backend): mute the remote audio track locally.
    setReportOpen(true);
  };
  const cancelReport = () => {
    setReportOpen(false);
    setBlurFaces(false);
    setMuteAudio(false);
  };
  const faceStyle = {
    filter: blurFaces ? 'blur(28px) saturate(0.8)' : undefined,
    transition: 'filter 400ms ease',
  };
  const nextId = useRef(0);
  const [sharing, setSharing] = useState<{
    id: number;
    summary: string;
  } | null>(null);
  const { sec: elapsedSec, label: elapsed } = useElapsed();
  // Debates you both voted on, and the Breakup Certificate shown when you move on.
  const [debates, setDebates] = useState<Debate[]>([]);
  const [certOpen, setCertOpen] = useState(false);
  const [keepOpen, setKeepOpen] = useState(false); // 5-second Keep in Touch, before any certificate
  const [callSec, setCallSec] = useState(0); // call length frozen when the certificate opens
  // How the call ended: Next (closing the certificate goes on to someone new) or End (closing leaves).
  const [endedBy, setEndedBy] = useState<'next' | 'end'>('next');
  const endCall = (by: 'next' | 'end') => {
    setEndedBy(by);
    setCallSec(elapsedSec);
    setKeepOpen(true);
  };

  // A shared Feed post shows on the call for a few seconds.
  useEffect(() => {
    if (!sharing) return;
    const id = window.setTimeout(() => setSharing(null), 5000);
    return () => window.clearTimeout(id);
  }, [sharing]);
  const { stream, failed } = useCamera(true);

  const wide = useWide();

  // Phones: Playground drawer. Closed to start, so the first thing you see is the person.
  const [playOpen, setPlayOpen] = useState(false);
  const drawerId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Closed drawer: out of the tab order and hidden from screen readers.
  // Re-applied when the layout switches, because the phone drawer is a fresh element then.
  useEffect(() => {
    const el = drawerRef.current as (HTMLElement & { inert?: boolean }) | null;
    if (el) el.inert = !playOpen;
  }, [playOpen, wide]);
  // Switching to the larger layout closes the phone drawer, so it isn't found open when coming back.
  useEffect(() => {
    if (wide) setPlayOpen(false);
  }, [wide]);
  // Escape closes the drawer, unless a popup (Report, Keep in touch…) is open and handles it.
  useEffect(() => {
    if (!playOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setPlayOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playOpen]);

  const enter = (delay: number, from = 'translateX(28px)') =>
    ({
      animation: `brkLiveIn 650ms cubic-bezier(0.22,1,0.36,1) ${delay}ms both`,
      ['--from' as string]: from,
    }) as React.CSSProperties;

  // Luxury theme: smoky chips over the video.
  const chip =
    'flex items-center gap-2 border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-onyx)_60%,transparent)] px-3 py-1.5 font-lux-label text-[12px] text-lux-ivory backdrop-blur-md';

  const protections = (blurFaces || muteAudio) && (
    <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row">
      {blurFaces && (
        <span className={chip}>
          <ScanFace size={13} strokeWidth={1.5} /> Blurred
        </span>
      )}
      {muteAudio && (
        <span className={chip}>
          <VolumeX size={13} strokeWidth={1.5} /> Muted
        </span>
      )}
    </div>
  );

  const playground = (
    <Playground
      partnerName={person.name}
      onShare={(summary) => setSharing({ id: nextId.current++, summary })}
      onDebate={(d) => setDebates((all) => [...all, d])}
    />
  );

  const styles = (
    <style>{`
      @keyframes brkLiveIn { from { opacity: 0; transform: var(--from) } to { opacity: 1; transform: none } }
      @keyframes brkLivePulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.3 } }
      @keyframes brkBreathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.03) } }
      @media (prefers-reduced-motion: reduce) { .lux-drawer { transition: none !important } }
    `}</style>
  );

  const popups = (
    <>
      {/* PRD 6.2: Next or End first asks, privately, whether to keep in touch. */}
      <KeepInTouch
        open={keepOpen}
        partner={person.name}
        partnerPhoto={person.photo}
        youPhoto="https://i.pravatar.cc/600?img=32" // TODO(backend): your verified selfie (same placeholder as Profile)
        then={endedBy}
        seconds={callSec}
        onMoveOn={(go) => {
          if (go) setEndedBy(go); // heading somewhere from the breakup result: closing the certificate goes there
          setKeepOpen(false);
          setCertOpen(true);
        }}
        onDismiss={() => setKeepOpen(false)}
        onContinue={(go) => {
          setKeepOpen(false);
          if (go === 'end') onEnd();
          else onSkip();
        }}
      />

      {/* PRD 6.3: no mutual Keep in Touch, so the call ends with the Breakup Certificate. */}
      <BreakupCertificate
        open={certOpen}
        you="You" // TODO(backend): your anonymous handle
        partner={person.name}
        seconds={callSec}
        debates={debates}
        shares={nextId.current}
        onNext={() => {
          setCertOpen(false);
          onSkip();
        }}
        onLeave={onEnd}
        onClose={endedBy === 'end' ? onEnd : undefined}
      />

      <ReportDialog
        open={reportOpen}
        partnerName={person.name}
        blurFaces={blurFaces}
        muteAudio={muteAudio}
        onBlurFaces={setBlurFaces}
        onMuteAudio={setMuteAudio}
        onCancel={cancelReport}
        // TODO(backend): send the report to the safety team before leaving.
        onSubmit={() => {
          setReportOpen(false);
          onEnd();
        }}
        onSkip={() => {
          cancelReport();
          onSkip();
        }}
      />
    </>
  );

  /* ── Larger screens: three columns. Their video, the Playground in the middle, your camera. ── */
  if (wide) {
    return (
      <div
        className="relative isolate grid h-dvh grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)_minmax(0,1.5fr)] gap-5 bg-lux-onyx p-6 font-lux-body text-lux-ivory antialiased"
        style={{
          background: `radial-gradient(60% 50% at 10% 0%, color-mix(in srgb, var(--lux-oxblood) 70%, transparent), transparent 70%),
            radial-gradient(50% 50% at 100% 100%, color-mix(in srgb, var(--lux-garnet) 14%, transparent), transparent 70%),
            var(--lux-onyx)`,
        }}
      >
        {styles}

        {/* Match */}
        <div ref={remoteRef} className="relative min-h-0 overflow-hidden border border-lux-line bg-lux-surface">
          <img
            src={person.photo}
            alt={`${person.name}'s video`}
            className="h-full w-full object-cover"
            style={{ animation: entering ? undefined : 'brkBreathe 10s ease-in-out infinite', ...faceStyle }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 35%, transparent), transparent 30%, transparent 55%, var(--lux-onyx) 100%)' }}
          />
          {/* Inner hairline frame */}
          <div className="pointer-events-none absolute inset-3 border border-lux-line" />
          <div className={`absolute left-6 top-6 ${chip}`} style={enter(500, 'translateY(-10px)')}>
            <LiveMark />
            Live
          </div>
          {protections && <div className="absolute right-6 top-6">{protections}</div>}
          <div className="absolute bottom-6 left-6 right-6 flex flex-col items-start" style={enter(600, 'translateY(10px)')}>
            <div className="font-lux-display text-[2.4rem] italic leading-none text-lux-ivory">{person.name}</div>
            <div className="mt-3 font-lux-label text-[12px] text-lux-champagne">{person.tag}</div>
          </div>
          {/* A Feed post you put on screen */}
          {sharing && (
            <div
              key={sharing.id}
              role="status"
              className="absolute left-6 top-16 flex max-w-[calc(100%-3rem)] items-center gap-3 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_75%,transparent)] px-3 py-2.5 text-xs backdrop-blur-md"
              style={{ animation: 'brkLiveIn 450ms cubic-bezier(0.22,1,0.36,1) both', ['--from' as string]: 'translateY(-8px)' }}
            >
              <ScreenShare size={15} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
              <span className="min-w-0">
                <span className="block font-lux-label text-[12px] text-lux-champagne">You’re showing {person.name}</span>
                <span className="mt-0.5 block truncate text-lux-ivory">{sharing.summary}</span>
              </span>
            </div>
          )}
        </div>

        {/* Playground, with the call controls floating under it */}
        <aside
          className="mb-[5rem] min-h-0 border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-surface)_80%,transparent)] p-4 backdrop-blur-xl"
          style={enter(300)}
          aria-label="Playground"
        >
          {playground}
        </aside>

        {/* You */}
        <div className="relative min-h-0 overflow-hidden border border-lux-line-soft bg-lux-surface" style={enter(150)}>
          {stream ? (
            <video
              autoPlay
              muted
              playsInline
              ref={(el) => {
                if (el && el.srcObject !== stream) el.srcObject = stream;
              }}
              className="h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)', ...faceStyle }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <div className="flex flex-col items-center gap-5 text-center">
                <div className="grid h-24 w-24 place-items-center rounded-full border border-lux-champagne p-1.5">
                  <div className="grid h-full w-full place-items-center rounded-full bg-lux-oxblood font-lux-display text-2xl italic text-lux-champagne">You</div>
                </div>
                <span className="font-lux-label text-[12px] text-lux-taupe">{failed ? 'Camera unavailable' : 'Starting camera…'}</span>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-3 border border-lux-line-soft" />
          <div className={`absolute left-6 top-6 ${chip}`}>
            You {muted && <MicOff size={13} strokeWidth={1.5} className="text-lux-garnet-light" />}
          </div>
        </div>

        {/* Controls: call time on the left, the three actions on the right */}
        <div className="absolute bottom-6 left-1/2 z-10 w-[min(480px,calc(100vw-2rem))] -translate-x-1/2">
          <div
            className="flex w-full items-center justify-between gap-2 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_82%,transparent)] p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
            style={enter(700, 'translateY(16px)')}
          >
            <div className="flex items-center gap-3 pl-3 pr-2" aria-label={`Call time ${elapsed}`} role="timer">
              <LiveMark size={8} />
              <span className="font-lux-display text-[1.9rem] italic leading-none tabular-nums text-lux-ivory">{elapsed}</span>
            </div>
            <div className="flex items-center gap-2">
              <SquareButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
                {muted ? <MicOff size={18} strokeWidth={1.5} /> : <Mic size={18} strokeWidth={1.5} />}
              </SquareButton>
              <SquareButton label="Report" onClick={openReport} active={reportOpen}>
                <Flag size={18} strokeWidth={1.5} />
              </SquareButton>
              <button
                type="button"
                onClick={() => endCall('end')}
                aria-label="End call"
                className="flex h-12 items-center gap-2.5 bg-lux-garnet px-6 font-lux-label text-[13px] text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
              >
                <PhoneOff size={17} strokeWidth={1.5} /> End
              </button>
            </div>
          </div>
        </div>

        {popups}
      </div>
    );
  }

  /* ── Phones: WhatsApp-style. Their video fills the screen, your camera floats, the Playground is a bottom sheet. ── */
  return (
    <div className="relative isolate h-dvh overflow-hidden bg-lux-onyx font-lux-body text-lux-ivory antialiased">
      {styles}

      {/* Stage: their video fills it */}
      <div ref={stageRef} className="absolute inset-0">
        <div ref={remoteRef} className="absolute inset-0 overflow-hidden bg-lux-surface">
          <img
            src={person.photo}
            alt={`${person.name}'s video`}
            className="h-full w-full object-cover"
            style={{ animation: entering ? undefined : 'brkBreathe 12s ease-in-out infinite', ...faceStyle }}
          />
          {/* Shade top and bottom so the name and controls read on any footage */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 70%, transparent) 0%, transparent 22%, transparent 62%, color-mix(in srgb, var(--lux-onyx) 85%, transparent) 100%)',
            }}
          />
        </div>

        {/* Top: who you're with, call time, and any protections that are on */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 sm:p-7" style={enter(400, 'translateY(-10px)')}>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 font-lux-label text-[12px] text-lux-ivory">
              <LiveMark /> Live
              <span className="text-lux-taupe">·</span>
              <span role="timer" aria-label={`Call time ${elapsed}`} className="tabular-nums text-lux-ivory">
                {elapsed}
              </span>
            </div>
            <div className="mt-2.5 truncate font-lux-display text-[2rem] italic leading-none text-lux-ivory sm:text-[2.6rem]">{person.name}</div>
            <div className="mt-2 truncate text-[13px] text-lux-champagne">{person.tag}</div>
          </div>
          {protections}
        </div>

        {/* A Feed post you put on screen */}
        {sharing && (
          <div
            key={sharing.id}
            role="status"
            className="absolute left-1/2 top-40 flex w-[min(360px,calc(100%-2.5rem))] -translate-x-1/2 items-center gap-3 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_78%,transparent)] px-3.5 py-3 text-xs backdrop-blur-md sm:top-44"
            style={{ animation: 'brkLiveIn 450ms cubic-bezier(0.22,1,0.36,1) both', ['--from' as string]: 'translate(-50%, -8px)' }}
          >
            <ScreenShare size={16} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
            <span className="min-w-0">
              <span className="block font-lux-label text-[11px] text-lux-champagne">You’re showing {person.name}</span>
              <span className="mt-0.5 block truncate text-[13px] text-lux-ivory">{sharing.summary}</span>
            </span>
          </div>
        )}

        {/* You: a small floating tile. Drag it to any corner, like on a phone call. */}
        <SelfTile stream={stream} failed={failed} muted={muted} faceStyle={faceStyle} boundsRef={stageRef} style={enter(250, 'translateY(16px)')} />

        {/* Controls: a row of round buttons, bottom centre */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8" style={enter(600, 'translateY(16px)')}>
          <div className="flex items-center gap-3 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_70%,transparent)] p-2.5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:gap-4 sm:p-3">
            <RoundButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
              {muted ? <MicOff size={20} strokeWidth={1.5} /> : <Mic size={20} strokeWidth={1.5} />}
            </RoundButton>
            <button
              type="button"
              onClick={() => setPlayOpen((o) => !o)}
              aria-expanded={playOpen}
              aria-controls={drawerId}
              aria-label={playOpen ? 'Close the Playground' : 'Open the Playground'}
              className={`flex h-12 items-center gap-2.5 rounded-full border px-4 font-lux-label text-[12px] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne sm:h-14 sm:px-6 ${
                playOpen ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-champagne text-lux-champagne hover:bg-lux-oxblood'
              }`}
            >
              <Sparkles size={18} strokeWidth={1.5} />
              <span className="hidden sm:inline">Playground</span>
            </button>
            <RoundButton label="Report" onClick={openReport} active={reportOpen}>
              <Flag size={19} strokeWidth={1.5} />
            </RoundButton>
            <button
              type="button"
              onClick={() => endCall('end')}
              aria-label="End call"
              title="End call"
              className="grid h-12 w-12 place-items-center rounded-full bg-lux-garnet text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne sm:h-14 sm:w-14"
            >
              <PhoneOff size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Playground bottom sheet. Tap above it to close. */}
      <div
        aria-hidden="true"
        onClick={() => setPlayOpen(false)}
        className={`absolute inset-0 z-20 bg-[color-mix(in_srgb,var(--lux-onyx)_45%,transparent)] transition-opacity duration-500 ${
          playOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        ref={drawerRef}
        id={drawerId}
        aria-label="Playground"
        aria-hidden={!playOpen}
        className={`lux-drawer absolute inset-x-0 bottom-0 z-30 flex h-[90dvh] flex-col border-t border-lux-line bg-lux-onyx transition-transform duration-500 ${
          playOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{
          transitionTimingFunction: 'cubic-bezier(0.22,1,0.36,1)',
          background: 'radial-gradient(70% 40% at 100% 0%, color-mix(in srgb, var(--lux-oxblood) 70%, transparent), transparent 70%), var(--lux-onyx)',
        }}
      >
        {/* Grab handle */}
        <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-lux-line" />
        <header className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-3">
          <div>
            <div className="font-lux-label text-[11px] text-lux-champagne">Something to do together</div>
            <h2 className="mt-1 font-lux-display text-[1.7rem] italic leading-none text-lux-ivory">Playground</h2>
          </div>
          <button
            type="button"
            onClick={() => setPlayOpen(false)}
            aria-label="Close the Playground"
            className="grid h-10 w-10 shrink-0 place-items-center border border-lux-line-soft text-lux-taupe transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
          >
            <X size={17} strokeWidth={1.5} />
          </button>
        </header>
        <div className="min-h-0 flex-1 px-5 pb-5">{playground}</div>
      </aside>

      {popups}
    </div>
  );
};
