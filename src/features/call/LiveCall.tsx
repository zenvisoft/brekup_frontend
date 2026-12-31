/**
 * Live call, like a WhatsApp video call on every screen: the match's video fills it, your camera floats in a
 * small tile you can drag to any corner, and the controls sit at the bottom.
 *
 * Memes and games stay out of the way until someone taps the Memes button. Then the screen splits: the panel
 * takes the lower part on upright screens, or the right side on wide ones, and both faces stay in view. The panel
 * stays mounted while closed, so a half-played round survives.
 *
 * Video and audio are live, through Agora or straight between the browsers (useCallConnection.ts).
 */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Flag, Mic, MicOff, PhoneOff, ScanFace, Smile, Sticker, Video, VideoOff, VolumeX, X } from 'lucide-react';
import type { CallEnded, CallSession } from '../../services/realtime';
import { useMedia } from '../../components/common/useMedia';
import { useSession } from '../../services/session';
import { RemoteVideo, REVEAL_MS } from './RemoteVideo';
import { useCallConnection } from './useCallConnection';
import { FilterTray } from './filters/FilterTray';
import { MemePanelProps } from './memes/MemePanel';
import { Drop, MemeStage } from './memes/MemeStage';
import { FloatingReactions, useReactions } from './memes/Reactions';
import { Playground, PlaygroundTab } from './Playground';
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
    className={`grid h-12 w-12 place-items-center rounded-full border transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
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
  /** Kept free above and below, for the name and whatever is at the bottom. */
  top: number;
  bottom: number;
  style?: React.CSSProperties;
}> = ({ stream, failed, cameraOn, muted, faceStyle, boundsRef, top, bottom, style }) => {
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

  const side = box.W >= 640 ? 24 : 12;
  const small = box.H > 0 && box.H < 520; // split screen, or a phone on its side
  const at = (c: Corner) => ({
    x: c[1] === 'l' ? side : box.W - box.w - side,
    y: c[0] === 't' ? top : Math.max(8, box.H - box.h - bottom),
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
      className={`absolute z-10 aspect-[3/4] ${small ? 'w-[92px]' : 'w-[30vw] max-w-[128px] sm:w-[168px] sm:max-w-none lg:w-[188px]'} cursor-grab touch-none select-none overflow-hidden border border-lux-champagne bg-lux-surface shadow-[0_24px_44px_-16px_rgba(0,0,0,0.95)] active:cursor-grabbing focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne`}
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

/** Room for the panel beside the video; otherwise it opens under it. */
const SIDE = '(min-width: 1024px), (min-width: 640px) and (orientation: landscape)';
/** Large enough for the full-size cards in the panel. */
const ROOMY = '(min-width: 1024px) and (min-height: 640px)';
const EASE = 'cubic-bezier(0.22,1,0.36,1)';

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
  const { selfView: stream, filter, filterStatus, setFilter, remote, cameraProblem, retryCamera, startedAt, problem, theirCameraOff, revealed, reveal, theyRevealed } = useCallConnection(session, muted, cameraOn);
  const theirVideoRef = useRef<HTMLVideoElement>(null);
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
  const side = useMedia(SIDE, true);
  const roomy = useMedia(ROOMY, true);

  // The memes and games panel. Closed to start: the call is about the person.
  const [playOpen, setPlayOpen] = useState(false);
  const [goTo, setGoTo] = useState<{ tab: PlaygroundTab; n: number } | null>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Closed: out of the tab order and hidden from screen readers.
  useEffect(() => {
    const el = panelRef.current as (HTMLElement & { inert?: boolean }) | null;
    if (el) el.inert = !playOpen;
  }, [playOpen]);
  // They answered a game while your panel is closed: say so, or they would wait for nothing.
  const [waiting, setWaiting] = useState<PlaygroundTab | null>(null);
  useEffect(() => {
    const off = [
      session.on('call:waiting', ({ game }) => setWaiting(game === 'pair' ? 'thisorthat' : 'icebreaker')),
      session.on('call:advance', () => setWaiting(null)), // they moved on without you
    ];
    return () => off.forEach((f) => f());
  }, [session]);
  useEffect(() => {
    if (playOpen) setWaiting(null);
  }, [playOpen, waiting]);
  const togglePlay = () => {
    if (!playOpen && waiting) setGoTo((g) => ({ tab: waiting, n: (g?.n ?? 0) + 1 }));
    setFiltersOpen(false);
    setPlayOpen((o) => !o);
  };
  // Escape closes the panel, unless a popup (Report, Keep in touch…) is open and handles it.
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
    />
  );

  const playground = (
    <Playground
      partnerName={person.name}
      session={session}
      memes={{ shown, onDrop: sendMeme, onReact: react }}
      onDebate={(d) => setDebates((all) => [...all, d])}
      compact={!roomy}
      goTo={goTo}
      onClose={() => setPlayOpen(false)}
    />
  );

  const styles = (
    <style>{`
      @keyframes brkLiveIn { from { opacity: 0; transform: var(--from) } to { opacity: 1; transform: none } }
      @keyframes brkLivePulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.3 } }
      @media (prefers-reduced-motion: reduce) { .lux-split { transition: none !important } }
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
          compact={!roomy}
          // Low on the screen, so it never lands on their face
          className={roomy ? 'fixed bottom-28 left-6' : 'fixed bottom-[6.25rem] left-3 w-[min(19.5rem,calc(100vw-1.5rem))]'}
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

  // How much of the screen the panel takes. Under the video it runs behind the controls, which never move.
  const panelW = roomy ? 'clamp(340px, 30vw, 440px)' : '300px';
  const panelH = 'max(57dvh, min(450px, 100dvh - 190px))';
  const split = playOpen && !side;
  const above = filterTray ? 156 : drop && !split ? (roomy ? 0 : 190) : 0; // something is open over the controls

  return (
    <div className="relative isolate h-dvh overflow-hidden bg-lux-onyx font-lux-body text-lux-ivory antialiased">
      {styles}

      {/* Stage: their video fills it. It gives up room while the panel is open. */}
      <div ref={stageRef} className="lux-split absolute left-0 top-0" style={{ right: playOpen && side ? panelW : 0, bottom: split ? panelH : 0, transition: `right 500ms ${EASE}, bottom 500ms ${EASE}` }}>
        <div ref={remoteRef} className="absolute inset-0 isolate overflow-hidden bg-lux-surface">
          {theirVideo}
          {/* Shade top and bottom so the name and controls read on any footage */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, color-mix(in srgb, var(--lux-onyx) 75%, transparent) 0%, transparent max(20%, 9rem), transparent 72%, color-mix(in srgb, var(--lux-onyx) 75%, transparent) 100%)',
            }}
          />
        </div>

        {/* Top: who you're with, call time, and any protections that are on */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-[max(0.9rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5" style={enter(400, 'translateY(-10px)')}>
          <div className="min-w-0 [text-shadow:0_1px_3px_rgba(0,0,0,0.9),0_0_14px_rgba(0,0,0,0.65)]">
            <div className={`truncate font-lux-display italic leading-tight text-lux-ivory ${split || !roomy ? 'text-[1.5rem]' : 'text-[2.2rem]'}`}>{person.name}</div>
            <div className="mt-1 flex items-center gap-2.5 text-[13px] text-lux-champagne">
              <LiveMark />
              <span key={lastSeconds ? secondsLeft : 'calm'} role="timer" aria-label={`${timeLeft} left`} className={`shrink-0 tabular-nums ${lastSeconds ? 'lux-pop text-[17px] text-lux-garnet-light' : 'text-lux-ivory'}`}>
                {timeLeft}
              </span>
              <span className="truncate">{person.tag}</span>
            </div>
          </div>
          <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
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
        <SelfTile stream={stream} failed={failed} cameraOn={cameraOn} muted={muted} faceStyle={selfStyle(5)} boundsRef={stageRef} top={roomy ? 104 : 84} bottom={split ? 12 : 104 + above} style={enter(250, 'translateY(16px)')} />

        {revealCard && !(drop && !split) && (
          <div className="absolute left-3 max-w-[calc(100%-8rem)] transition-[bottom] duration-500 sm:left-6" style={{ bottom: split ? 12 : 104 + above }}>
            {revealCard}
          </div>
        )}
      </div>

      {/* Memes and games: the other half of the split screen */}
      <aside
        ref={panelRef}
        id={panelId}
        aria-label="Memes and games"
        aria-hidden={!playOpen}
        className={`lux-split absolute flex flex-col border-lux-line ${side ? 'inset-y-0 right-0 border-l px-4 pb-4 pt-3' : 'inset-x-0 bottom-0 border-t px-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-1'}`}
        style={{
          ...(side ? { width: panelW } : { height: panelH }),
          transform: playOpen ? 'none' : side ? 'translateX(100%)' : 'translateY(100%)',
          visibility: playOpen ? 'visible' : 'hidden',
          transition: `transform 500ms ${EASE}, visibility 0s ${playOpen ? '0s' : '500ms'}`,
          background: 'radial-gradient(70% 40% at 100% 0%, color-mix(in srgb, var(--lux-oxblood) 70%, transparent), transparent 70%), var(--lux-onyx)',
        }}
      >
        {playground}
      </aside>

      {/* Controls: always in the same place at the bottom, with the filters opening just above them */}
      <div
        className="lux-split pointer-events-none absolute bottom-0 left-0 z-10 flex flex-col items-center gap-3 px-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
        style={{ right: playOpen && side ? panelW : 0, transition: `right 500ms ${EASE}` }}
      >
        {filterTray && <div className="pointer-events-auto w-full max-w-[40rem]">{filterTray}</div>}
        <div
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_70%,transparent)] p-2 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:gap-3"
          style={enter(600, 'translateY(16px)')}
        >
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
            onClick={togglePlay}
            aria-expanded={playOpen}
            aria-controls={panelId}
            aria-label={playOpen ? 'Close memes and games' : waiting ? 'Open memes and games. They are waiting for your answer.' : 'Open memes and games'}
            title="Memes and games"
            className={`relative flex h-12 items-center gap-2 rounded-full border px-3.5 font-lux-label text-[12px] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
              playOpen ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-champagne text-lux-champagne hover:bg-lux-oxblood'
            }`}
          >
            <Sticker size={20} strokeWidth={1.5} />
            <span className="max-[359px]:hidden">Memes</span>
            {waiting && !playOpen && (
              <span role="status" className="lux-pop absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap border border-lux-champagne bg-lux-champagne px-2.5 py-1.5 text-[11px] text-lux-onyx">
                Your turn
              </span>
            )}
          </button>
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
      </div>

      {popups}
    </div>
  );
};
