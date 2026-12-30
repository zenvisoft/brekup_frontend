/**
 * Live call. Three layouts, picked by screen width:
 *  - Larger screens (1024px+): three columns. The match's video, the Playground in the middle with the
 *    call controls floating under it, and your own camera.
 *  - Phones (under 640px): both faces side by side at the top, the Playground always open under them, and
 *    the controls at the bottom. Fills the screen exactly, so nothing scrolls under the browser's toolbar.
 *  - Tablets in between: like a WhatsApp video call. The match's video fills the screen, your camera floats in a small
 *    tile you can drag to any corner, round controls sit at the bottom, and the Playground opens as a
 *    bottom sheet (90% of the screen). It stays mounted while closed, so a half-played round survives.
 *
 * Video and audio are live, through Agora or straight between the browsers (useCallConnection.ts).
 */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Flag, Mic, MicOff, PhoneOff, ScanFace, ShieldAlert, Smile, Sparkles, Video, VideoOff, VolumeX, X } from 'lucide-react';
import type { CallEnded, CallSession } from '../../services/realtime';
import { PHONE, useMedia } from '../../components/common/useMedia';
import { useSession } from '../../services/session';
import { RemoteVideo, REVEAL_MS } from './RemoteVideo';
import { useCallConnection } from './useCallConnection';
import { useVideoSafety } from './safety/useVideoSafety';
import { SafetyDevPanel } from './safety/SafetyDevPanel';
import { FilterTray } from './filters/FilterTray';
import { MemePanelProps } from './memes/MemePanel';
import { Drop, MemeStage } from './memes/MemeStage';
import { FloatingReactions, useReactions } from './memes/Reactions';
import { Playground } from './Playground';
import { ReportDialog } from './ReportDialog';
import { BreakupCertificate, Debate } from './BreakupCertificate';
import { KeepInTouch } from './KeepInTouch';

/** Seconds left on the three-minute fuse. The backend ends the call; this only shows the time. */
const useCountdown = (startedAt: number | null, total: number) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [startedAt]);
  const left = startedAt === null ? total : Math.min(total, Math.max(0, Math.ceil(total - (now - startedAt) / 1000)));
  return { left, text: `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}` };
};

export interface LiveCallProps {
  session: CallSession;
  /** The match's video tile. */
  remoteRef: React.Ref<HTMLDivElement>;
  /** True while the call is still being revealed (holds off the photo's breathing motion). */
  entering: boolean;
  onSkip: () => void;
  onEnd: () => void;
  /** Sends the report and leaves the call. */
  onReport: (report: { reason: string; context: string }) => Promise<void>;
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

/** Puts your camera in a video element. Muted in code and started by hand, because iPhones can ignore the attributes. */
const showSelf = (el: HTMLVideoElement | null, stream: MediaStream) => {
  if (!el || el.srcObject === stream) return;
  el.muted = true;
  el.srcObject = stream;
  el.play().catch(() => {});
};

/**
 * Your own camera as a small floating tile over their video, like a phone call.
 * Drag it anywhere and it settles in the nearest corner; arrow keys move it between corners.
 * It stays clear of the name at the top and the controls at the bottom.
 */
const SelfTile: React.FC<{
  stream: MediaStream | null;
  failed: boolean;
  cameraOn: boolean;
  muted: boolean;
  faceStyle: React.CSSProperties;
  boundsRef: React.RefObject<HTMLElement>;
  /** Extra room at the bottom, while something else is open there. */
  lift: number;
  style?: React.CSSProperties;
}> = ({ stream, failed, cameraOn, muted, faceStyle, boundsRef, lift, style }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [corner, setCorner] = useState<Corner>('br');
  const [box, setBox] = useState({ W: 0, H: 0, w: 0, h: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  // Latest drag position, read on release: a quick flick can release before React has re-rendered.
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  // Track the stage and tile sizes (the stage narrows when the Playground drawer opens).
  // Not useLayoutEffect: that runs before the stage around us has its ref, so the tile would stay hidden.
  useEffect(() => {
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
  const BOTTOM = (wide ? 132 : 112) + lift; // above the controls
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
      {stream && !failed && cameraOn ? (
        <video
          autoPlay
          muted
          playsInline
          ref={(el) => {
            showSelf(el, stream);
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
            <span className="font-lux-label text-[11px] leading-tight text-lux-taupe">{failed || !cameraOn ? 'Camera off' : 'Starting…'}</span>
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

export const LiveCall: React.FC<LiveCallProps> = ({ session, remoteRef, entering, onSkip, onEnd, onReport }) => {
  const { me } = useSession();
  const person = { name: session.partner.handle, tag: `${session.partner.vibe} · ${session.partner.language}` };
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  // Report popup, plus the protections it turns on while you decide (your device only).
  const [reportOpen, setReportOpen] = useState(false);
  const [blurFaces, setBlurFaces] = useState(false);
  const [muteAudio, setMuteAudio] = useState(false);
  const openReport = () => {
    setBlurFaces(true);
    setMuteAudio(true);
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
  /** Your own picture, blurred the way they see you until you reveal. The amount fits the size it is shown at. */
  const selfStyle = (px: number): React.CSSProperties =>
    blurFaces ? faceStyle : { filter: `blur(${revealed ? 0 : px}px)`, transition: `filter ${REVEAL_MS}ms cubic-bezier(0.4,0,0.2,1)` };
  const { selfView: stream, filter, filterStatus, setFilter, remote, cameraProblem, retryCamera, startedAt, problem, theirCameraOff, hiddenForThem, revealed, reveal, theyRevealed } = useCallConnection(session, muted, cameraOn);
  // Blurs their video when it may show nudity. Checked on this device only.
  const theirVideoRef = useRef<HTMLVideoElement>(null);
  const safety = useVideoSafety(theirVideoRef, remote, theirCameraOff || !theyRevealed); // the blur they send first needs no check
  const theyAreHidden = safety.status === 'hidden';
  // They are told, so an innocent mistake can be fixed.
  const toldHidden = useRef(false);
  useEffect(() => {
    if (startedAt === null || toldHidden.current === theyAreHidden) return;
    toldHidden.current = theyAreHidden;
    session.send('call:safety', { hidden: theyAreHidden });
  }, [theyAreHidden, startedAt, session]);
  const failed = cameraProblem !== null;
  /** With no camera yet, the button asks for it again; otherwise it switches it on and off. */
  const toggleCamera = async () => {
    if (!failed) return setCameraOn((c) => !c);
    setCameraOn(true);
    setCameraNote(true);
    await retryCamera();
  };
  // Say why there is no camera: when the call opens, and again whenever they tap the button.
  const [cameraNote, setCameraNote] = useState(true);
  const connecting = startedAt === null;
  const { left: secondsLeft, text: timeLeft } = useCountdown(startedAt, session.callSeconds);
  const lastSeconds = !connecting && secondsLeft <= 10;
  // Debates you both voted on, and the Breakup Certificate shown when you move on.
  const [debates, setDebates] = useState<Debate[]>([]);
  const [certOpen, setCertOpen] = useState(false);
  const [keepOpen, setKeepOpen] = useState(false); // 5-second Keep in Touch, before any certificate
  const [callSec, setCallSec] = useState(0); // call length frozen when the certificate opens
  // How the call ended: Next (closing the certificate goes on to someone new) or End (closing leaves).
  const [endedBy, setEndedBy] = useState<'next' | 'end'>('next');
  const endCall = (by: 'next' | 'end') => {
    if (connecting) return by === 'end' ? onEnd() : onSkip(); // nothing to keep in touch about yet
    setEndedBy(by);
    session.send('call:end');
  };
  // Time's up, or either of you ended it: the backend says so to both, and the silent choice opens.
  useEffect(
    () =>
      session.on('call:ended', (e: CallEnded) => {
        if (!e.decide) return;
        setReportOpen(false);
        setCallSec(e.seconds);
        setKeepOpen(true);
      }),
    [session],
  );

  // Memes dropped on this call (newest first), and the one on screen now.
  const [shown, setShown] = useState<MemePanelProps['shown']>([]);
  const [drop, setDrop] = useState<Drop | null>(null);
  const nextId = useRef(0);
  const { bubbles, react } = useReactions(session);
  const land = (post: Drop['post'], mine: boolean) => {
    if (!post.meme) return;
    setShown((all) => [{ post, mine }, ...all.filter((x) => x.post.id !== post.id || x.mine !== mine)]);
    setDrop({ id: nextId.current++, post, mine });
    navigator.vibrate?.(mine ? 10 : [20, 40, 20]);
  };
  useEffect(() => session.on('call:share', ({ post }) => land(post, false)), [session]);
  /** Sends it, and shows it here once the backend has passed it on. */
  const sendMeme: MemePanelProps['onDrop'] = (what) =>
    new Promise((resolve) => {
      const ref = nextId.current++;
      const finish = (problem: string | null) => {
        window.clearTimeout(late);
        off();
        resolve(problem);
      };
      const late = window.setTimeout(() => finish(connecting ? 'Wait until you’re both here.' : 'That one didn’t get through. Try again.'), 5000);
      const off = session.on('call:shared', (d) => {
        if (d.ref !== ref) return;
        if (d.error) return finish(d.error);
        setPlayOpen(false); // tablets: the sheet makes way for the meme
        land(d.post, true);
        finish(null);
      });
      session.send('call:share', 'post' in what ? { ref, postId: what.post.id, ...(session.callId === 'preview' ? { post: what.post } : {}) } : { ref, made: what.made });
    });

  // Funny filters
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterTray = filtersOpen && cameraOn && !failed && (
    <FilterTray value={filter} status={filterStatus} onChange={setFilter} onClose={() => setFiltersOpen(false)} hiddenFromThem={!revealed} />
  );
  const wide = useMedia(WIDE, true);
  const phone = useMedia(PHONE, false);

  // Tablets: Playground drawer. Closed to start, so the first thing you see is the person.
  const [playOpen, setPlayOpen] = useState(false);
  const drawerId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Closed drawer: out of the tab order and hidden from screen readers.
  // Re-applied when the layout switches, because the drawer is a fresh element then.
  useEffect(() => {
    const el = drawerRef.current as (HTMLElement & { inert?: boolean }) | null;
    if (el) el.inert = !playOpen;
  }, [playOpen, wide, phone]);
  // Switching to another layout closes the drawer, so it isn't found open when coming back.
  useEffect(() => {
    if (wide || phone) setPlayOpen(false);
  }, [wide, phone]);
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

  // You start blurred; this is how you show your face.
  const revealCard = !revealed && !failed && cameraOn && stream && (
    <div className="border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_82%,transparent)] p-3 text-left backdrop-blur-md">
      <p className="text-[13px] leading-snug text-lux-ivory">They see you blurred.</p>
      <button
        type="button"
        onClick={reveal}
        className="mt-2 flex h-11 items-center gap-2 border border-lux-champagne bg-lux-champagne px-4 font-lux-label text-[12px] text-lux-onyx transition-colors duration-300 hover:bg-transparent hover:text-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
      >
        <Eye size={16} strokeWidth={1.5} /> Reveal my face
      </button>
    </div>
  );

  const theirVideo = (
    <RemoteVideo
      videoRef={theirVideoRef}
      stream={remote}
      name={person.name}
      connecting={connecting}
      problem={problem}
      cameraOff={theirCameraOff}
      revealed={theyRevealed}
      muted={muteAudio}
      blurFaces={blurFaces}
      safety={safety}
      onReport={openReport}
      compact={phone}
    />
  );

  const playground = (
    <Playground
      partnerName={person.name}
      session={session}
      memes={{ shown, onDrop: sendMeme, onReact: react }}
      onDebate={(d) => setDebates((all) => [...all, d])}
      compact={phone}
    />
  );

  const styles = (
    <style>{`
      @keyframes brkLiveIn { from { opacity: 0; transform: var(--from) } to { opacity: 1; transform: none } }
      @keyframes brkLivePulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.3 } }
      @media (prefers-reduced-motion: reduce) { .lux-drawer { transition: none !important } }
    `}</style>
  );

  const popups = (
    <>
      {!keepOpen && !certOpen && (
        <MemeStage
          drop={drop}
          partnerName={person.name}
          callId={session.callId}
          onReact={react}
          onDone={() => setDrop(null)}
          compact={phone}
          className={wide ? 'fixed left-6 top-[13vh] w-[calc((100vw-5.5rem)*0.375)]' : phone ? 'fixed inset-x-3 bottom-[5.5rem]' : 'fixed inset-x-0 top-[15vh]'}
        />
      )}
      <FloatingReactions bubbles={bubbles} />

      {/* PRD 6.2: Next or End first asks, privately, whether to keep in touch. */}
      <KeepInTouch
        open={keepOpen}
        partner={person.name}
        session={session}
        then={endedBy}
        seconds={callSec}
        onMoveOn={(go) => {
          if (go) setEndedBy(go); // heading somewhere from the breakup result: closing the certificate goes there
          setKeepOpen(false);
          setCertOpen(true);
        }}
        onContinue={(go) => {
          setKeepOpen(false);
          if (go === 'end') onEnd();
          else onSkip();
        }}
      />

      {/* PRD 6.3: no mutual Keep in Touch, so the call ends with the Breakup Certificate. */}
      <BreakupCertificate
        open={certOpen}
        you={me?.profile.alias ?? 'You'}
        partner={person.name}
        seconds={callSec}
        debates={debates}
        shares={shown.length}
        onNext={() => {
          setCertOpen(false);
          onSkip();
        }}
        onLeave={onEnd}
        onClose={endedBy === 'end' ? onEnd : undefined}
      />

      {cameraProblem && cameraNote && !keepOpen && (
        <div role="alert" className="fixed left-1/2 top-24 z-40 max-sm:bottom-24 max-sm:top-auto flex w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 items-start gap-3 border border-lux-champagne bg-lux-surface p-4 font-lux-body text-[14px] leading-relaxed text-lux-ivory shadow-2xl">
          <VideoOff size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-lux-champagne" />
          <span className="min-w-0 flex-1 break-words">{cameraProblem}</span>
          <button type="button" aria-label="Close" onClick={() => setCameraNote(false)} className="-m-2 grid h-10 w-10 shrink-0 place-items-center text-lux-taupe hover:text-lux-ivory">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {hiddenForThem && !failed && cameraOn && !keepOpen && !certOpen && (
        <div role="alert" className="fixed left-1/2 top-24 z-40 max-sm:bottom-24 max-sm:top-auto flex w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 items-start gap-3 border border-lux-champagne bg-lux-surface p-4 font-lux-body text-[14px] leading-relaxed text-lux-ivory shadow-2xl">
          <ShieldAlert size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-lux-champagne" />
          <span className="min-w-0 flex-1">
            Your video is blurred for {person.name}. The safety check thinks it may show nudity. If that’s a mistake, put your face in the middle of the picture and it will clear by itself.
          </span>
        </div>
      )}
      {session.callId === 'preview' && <SafetyDevPanel safety={safety} compact={phone} />}

      <ReportDialog
        open={reportOpen}
        partnerName={person.name}
        blurFaces={blurFaces}
        muteAudio={muteAudio}
        onBlurFaces={setBlurFaces}
        onMuteAudio={setMuteAudio}
        onCancel={cancelReport}
        onSubmit={onReport}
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
        <div ref={remoteRef} className="relative isolate min-h-0 overflow-hidden border border-lux-line bg-lux-surface">
          {theirVideo}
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
          {stream && !failed && cameraOn ? (
            <video
              autoPlay
              muted
              playsInline
              ref={(el) => {
                showSelf(el, stream);
              }}
              className="h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)', ...selfStyle(14) }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <div className="flex flex-col items-center gap-5 text-center">
                <div className="grid h-24 w-24 place-items-center rounded-full border border-lux-champagne p-1.5">
                  <div className="grid h-full w-full place-items-center rounded-full bg-lux-oxblood font-lux-display text-2xl italic text-lux-champagne">You</div>
                </div>
                <span className="font-lux-label text-[12px] text-lux-taupe">{failed ? 'Camera unavailable' : !cameraOn ? 'Camera off' : 'Starting camera…'}</span>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-3 border border-lux-line-soft" />
          <div className={`absolute left-6 top-6 ${chip}`}>
            You {muted && <MicOff size={13} strokeWidth={1.5} className="text-lux-garnet-light" />}
          </div>
          {filterTray && <div className="absolute inset-x-6 bottom-28">{filterTray}</div>}
          {revealCard && <div className={`absolute right-6 transition-[bottom] duration-500 ${filterTray ? 'bottom-64' : 'bottom-28 xl:bottom-6'}`}>{revealCard}</div>}
        </div>

        {/* Controls: call time on the left, the actions on the right */}
        <div className="absolute bottom-6 left-1/2 z-10 w-[min(540px,calc(100vw-2rem))] -translate-x-1/2">
          <div
            className="flex w-full items-center justify-between gap-2 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_82%,transparent)] p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
            style={enter(700, 'translateY(16px)')}
          >
            <div className="flex items-center gap-3 pl-3 pr-2" aria-label={`${timeLeft} left`} role="timer">
              <LiveMark size={8} />
              <span key={lastSeconds ? secondsLeft : 'calm'} className={`font-lux-display text-[1.9rem] italic leading-none tabular-nums ${lastSeconds ? 'lux-pop text-lux-garnet-light' : 'text-lux-ivory'}`}>{timeLeft}</span>
            </div>
            <div className="flex items-center gap-2">
              <SquareButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
                {muted ? <MicOff size={18} strokeWidth={1.5} /> : <Mic size={18} strokeWidth={1.5} />}
              </SquareButton>
              <SquareButton label={cameraOn && !failed ? 'Turn camera off' : 'Turn camera on'} onClick={toggleCamera} active={!cameraOn || failed}>
                {cameraOn && !failed ? <Video size={18} strokeWidth={1.5} /> : <VideoOff size={18} strokeWidth={1.5} />}
              </SquareButton>
              <SquareButton label="Funny filters" onClick={() => setFiltersOpen((o) => !o)} active={filter !== 'none'}>
                <Smile size={18} strokeWidth={1.5} />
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

  /* ── Phones: both faces side by side, the Playground under them, controls at the bottom. ── */
  if (phone) {
    const tile = 'relative isolate min-w-0 overflow-hidden border bg-lux-surface';
    const shade = 'pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--lux-onyx)_80%,transparent),transparent)]';
    const nameplate = 'pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center gap-1.5 font-lux-display text-[1.05rem] italic leading-tight text-lux-ivory';
    return (
      <div
        className="relative isolate flex h-dvh flex-col gap-2 overflow-hidden px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.25rem,env(safe-area-inset-top))] font-lux-body text-lux-ivory antialiased"
        style={{ background: 'radial-gradient(80% 45% at 100% 100%, color-mix(in srgb, var(--lux-oxblood) 70%, transparent), transparent 70%), var(--lux-onyx)' }}
      >
        {styles}

        {/* Time left, what you matched on, report */}
        <header className="flex h-11 shrink-0 items-center justify-between gap-3 pl-1" style={enter(400, 'translateY(-10px)')}>
          <div className="flex items-center gap-2.5" role="timer" aria-label={`${timeLeft} left`}>
            <LiveMark />
            <span key={lastSeconds ? secondsLeft : 'calm'} className={`font-lux-display text-[1.35rem] italic leading-none tabular-nums ${lastSeconds ? 'lux-pop text-lux-garnet-light' : 'text-lux-ivory'}`}>
              {timeLeft}
            </span>
          </div>
          <span className="min-w-0 truncate text-[13px] text-lux-champagne">{person.tag}</span>
          <button
            type="button"
            onClick={openReport}
            aria-label="Report"
            title="Report"
            className="-mr-2 grid h-11 w-11 shrink-0 place-items-center text-lux-taupe transition-colors hover:text-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-lux-champagne"
          >
            <Flag size={18} strokeWidth={1.5} />
          </button>
        </header>

        {/* The two of you. On short phones the videos give up some height, so a whole debate card still fits (400px = the rest of the screen). */}
        <div className="grid h-[clamp(130px,min(33dvh,calc(100dvh-400px)),300px)] shrink-0 grid-cols-2 gap-2">
          <div ref={remoteRef} className={`${tile} border-lux-line`}>
            {theirVideo}
            <div className={shade} />
            {protections && <div className="absolute left-2 top-2 z-[2]">{protections}</div>}
            <div className={nameplate}>
              <span className="truncate">{person.name}</span>
            </div>
          </div>

          <div className={`${tile} border-lux-line-soft`} style={enter(150)}>
            {stream && !failed && cameraOn ? (
              <video autoPlay muted playsInline ref={(el) => showSelf(el, stream)} className="h-full w-full object-cover" style={{ transform: 'scaleX(-1)', ...selfStyle(6) }} />
            ) : (
              <div className="grid h-full w-full place-items-center">
                <div className="flex flex-col items-center gap-2 px-3 pb-7 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-full border border-lux-champagne bg-lux-oxblood font-lux-display text-[17px] italic text-lux-champagne">You</div>
                  <span className="font-lux-label text-[11px] text-lux-taupe">{failed || !cameraOn ? 'Camera off' : 'Starting…'}</span>
                </div>
              </div>
            )}
            <div className={shade} />
            {!revealed && !failed && cameraOn && stream && (
              <button
                type="button"
                onClick={reveal}
                aria-label="Reveal my face. They see you blurred."
                className="absolute inset-x-2 top-2 flex h-11 items-center justify-center gap-1.5 border border-lux-champagne bg-lux-champagne px-1 font-lux-label text-[11px] text-lux-onyx transition-colors duration-300 active:bg-lux-champagne-soft focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
              >
                <Eye size={15} strokeWidth={1.5} className="shrink-0" /> Reveal my face
              </button>
            )}
            <div className={nameplate}>
              You {muted && <MicOff size={13} strokeWidth={1.5} className="text-lux-garnet-light" aria-label="Muted" />}
            </div>
          </div>
        </div>

        {/* Playground: always open. Filters open over it, so you can see your face while you pick. */}
        <section aria-label="Playground" className="relative min-h-0 flex-1" style={enter(300, 'translateY(16px)')}>
          {playground}
          {filterTray && <div className="absolute inset-x-0 bottom-0 z-10">{filterTray}</div>}
        </section>

        <div className="flex shrink-0 items-center justify-center gap-4" style={enter(600, 'translateY(16px)')}>
          <RoundButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
            {muted ? <MicOff size={20} strokeWidth={1.5} /> : <Mic size={20} strokeWidth={1.5} />}
          </RoundButton>
          <RoundButton label={cameraOn && !failed ? 'Turn camera off' : 'Turn camera on'} onClick={toggleCamera} active={!cameraOn || failed}>
            {cameraOn && !failed ? <Video size={20} strokeWidth={1.5} /> : <VideoOff size={20} strokeWidth={1.5} />}
          </RoundButton>
          <RoundButton label="Funny filters" onClick={() => setFiltersOpen((o) => !o)} active={filter !== 'none'}>
            <Smile size={20} strokeWidth={1.5} />
          </RoundButton>
          <button
            type="button"
            onClick={() => endCall('end')}
            aria-label="End call"
            title="End call"
            className="grid h-12 w-12 place-items-center rounded-full bg-lux-garnet text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
          >
            <PhoneOff size={20} strokeWidth={1.5} />
          </button>
        </div>

        {popups}
      </div>
    );
  }

  /* ── Tablets: WhatsApp-style. Their video fills the screen, your camera floats, the Playground is a bottom sheet. ── */
  return (
    <div className="relative isolate h-dvh overflow-hidden bg-lux-onyx font-lux-body text-lux-ivory antialiased">
      {styles}

      {/* Stage: their video fills it */}
      <div ref={stageRef} className="absolute inset-0">
        <div ref={remoteRef} className="absolute inset-0 isolate overflow-hidden bg-lux-surface">
          {theirVideo}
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
              <span key={lastSeconds ? secondsLeft : 'calm'} role="timer" aria-label={`${timeLeft} left`} className={`tabular-nums ${lastSeconds ? 'lux-pop text-[17px] text-lux-garnet-light' : 'text-lux-ivory'}`}>
                {timeLeft}
              </span>
            </div>
            <div className="mt-2.5 truncate font-lux-display text-[2rem] italic leading-none text-lux-ivory sm:text-[2.6rem]">{person.name}</div>
            <div className="mt-2 truncate text-[13px] text-lux-champagne">{person.tag}</div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <button
              type="button"
              onClick={openReport}
              aria-label="Report"
              title="Report"
              className="grid h-11 w-11 place-items-center rounded-full border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_45%,transparent)] text-lux-ivory backdrop-blur-md transition-colors hover:border-lux-champagne hover:text-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
            >
              <Flag size={17} strokeWidth={1.5} />
            </button>
            {protections}
          </div>
        </div>


        {/* You: a small floating tile. Drag it to any corner, like on a phone call. */}
        <SelfTile stream={stream} failed={failed} cameraOn={cameraOn} muted={muted} faceStyle={selfStyle(5)} boundsRef={stageRef} lift={filterTray ? 156 : 0} style={enter(250, 'translateY(16px)')} />

        {revealCard && (
          <div className={`absolute left-4 max-w-[calc(100%-10rem)] transition-[bottom] duration-500 sm:left-7 ${filterTray ? 'bottom-[16.75rem] sm:bottom-[18.75rem]' : 'bottom-28 sm:bottom-36'}`}>{revealCard}</div>
        )}
        {filterTray && <div className="absolute inset-x-4 bottom-28 z-10 sm:inset-x-7 sm:bottom-36">{filterTray}</div>}

        {/* Controls: a row of round buttons, bottom centre */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-8" style={enter(600, 'translateY(16px)')}>
          <div className="flex items-center gap-3 border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_70%,transparent)] p-2.5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:gap-4 sm:p-3">
            <RoundButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
              {muted ? <MicOff size={20} strokeWidth={1.5} /> : <Mic size={20} strokeWidth={1.5} />}
            </RoundButton>
            <RoundButton label={cameraOn && !failed ? 'Turn camera off' : 'Turn camera on'} onClick={toggleCamera} active={!cameraOn || failed}>
              {cameraOn && !failed ? <Video size={20} strokeWidth={1.5} /> : <VideoOff size={20} strokeWidth={1.5} />}
            </RoundButton>
            <RoundButton label="Funny filters" onClick={() => setFiltersOpen((o) => !o)} active={filter !== 'none'}>
              <Smile size={20} strokeWidth={1.5} />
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
