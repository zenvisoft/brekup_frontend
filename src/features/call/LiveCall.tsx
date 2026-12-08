/**
 * Live call: three sections side by side: the match's video, the Playground in the middle, and your own camera.
 * On small screens the two videos sit side by side on top and the Playground goes underneath.
 *
 * The match's video is their photo for now; your own tile shows your camera if the browser allows it.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Flag, Mic, MicOff, PhoneOff, ScanFace, ScreenShare, VolumeX } from 'lucide-react';
import { Person } from './CardStack';
import { PINK, Playground } from './Playground';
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

const ControlButton: React.FC<{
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
    className={`grid h-10 w-10 place-items-center rounded-full transition-[background-color,transform] hover:-translate-y-0.5 active:translate-y-0 sm:h-12 sm:w-12 ${
      active ? 'bg-white text-brk-bg-ink' : 'bg-white/[0.08] text-brk-text-cream hover:bg-white/[0.16]'
    }`}
  >
    {children}
  </button>
);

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

  const enter = (delay: number, from = 'translateX(28px)') =>
    ({
      animation: `brkLiveIn 650ms cubic-bezier(0.22,1,0.36,1) ${delay}ms both`,
      ['--from' as string]: from,
    }) as React.CSSProperties;

  // Casual look: soft colour glows behind everything, big rounded tiles with coloured rings, glassy pills.
  const ring = (c: string) => `0 0 0 3px var(--brk-bg-ink), 0 0 0 6px ${c}, 0 24px 60px -24px ${c}`;
  const chip = 'flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-semibold backdrop-blur-md';

  return (
    <div
      className="relative isolate flex min-h-dvh flex-col gap-5 p-4 sm:p-5 lg:grid lg:h-dvh lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)_minmax(0,1.5fr)] lg:grid-rows-1"
      style={{
        background: `radial-gradient(55% 45% at 12% 0%, color-mix(in oklab, ${PINK} 16%, transparent), transparent 70%),
          radial-gradient(50% 50% at 100% 100%, color-mix(in oklab, var(--brk-cobalt-500) 18%, transparent), transparent 70%),
          radial-gradient(40% 35% at 55% 55%, color-mix(in oklab, var(--brk-cobalt-400) 7%, transparent), transparent 70%)`,
      }}
    >
      <style>{`
        @keyframes brkLiveIn { from { opacity: 0; transform: var(--from) } to { opacity: 1; transform: none } }
        @keyframes brkLivePulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.35 } }
        @keyframes brkBreathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.035) } }
      `}</style>

      {/* Videos side by side on small screens. On desktop this wrapper dissolves (lg:contents) so the
          tiles join the page grid either side of the Playground, and the controls centre on the page. */}
      <div className="relative grid grid-cols-2 gap-5 p-1.5 lg:contents">
        {/* Match */}
        <div
          ref={remoteRef}
          className="relative aspect-[3/4] overflow-hidden rounded-[36px] bg-white/5 lg:col-start-1 lg:row-start-1 lg:aspect-auto"
          style={{ boxShadow: ring(PINK) }}
        >
          <img
            src={person.photo}
            alt={`${person.name}'s video`}
            className="h-full w-full object-cover"
            style={{
              animation: entering ? undefined : 'brkBreathe 9s ease-in-out infinite',
              ...faceStyle,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55" />
          <div className={`absolute left-4 top-4 ${chip}`} style={enter(500, 'translateY(-10px)')}>
            <span className="h-2 w-2 rounded-full bg-[var(--brk-cherry-500)]" style={{ animation: 'brkLivePulse 1.4s ease-in-out infinite' }} />
            LIVE
          </div>
          {(blurFaces || muteAudio) && (
            <div className="absolute right-4 top-4 flex gap-1.5">
              {blurFaces && (
                <span className={chip}>
                  <ScanFace size={13} /> Blurred
                </span>
              )}
              {muteAudio && (
                <span className={chip}>
                  <VolumeX size={13} /> Muted
                </span>
              )}
            </div>
          )}
          <div className="absolute bottom-4 left-4 right-4 flex flex-col items-start" style={enter(600, 'translateY(10px)')}>
            <div className="font-display text-2xl font-extrabold leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-[1.75rem]">{person.name}</div>
            <div className={`mt-2 ${chip} text-white/85`}>{person.tag}</div>
          </div>
          {/* A Feed post you put on screen */}
          {sharing && (
            <div
              key={sharing.id}
              role="status"
              className="absolute left-4 top-14 flex max-w-[calc(100%-2rem)] items-center gap-2.5 rounded-2xl border border-white/15 bg-black/45 px-3 py-2 text-xs backdrop-blur-md"
              style={{
                animation: 'brkLiveIn 450ms cubic-bezier(0.22,1,0.36,1) both',
                ['--from' as string]: 'translateY(-8px)',
              }}
            >
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
                style={{
                  background: `color-mix(in oklab, ${PINK} 25%, transparent)`,
                }}
              >
                <ScreenShare size={14} style={{ color: PINK }} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">You’re showing {person.name}</span>
                <span className="block truncate text-white/70">{sharing.summary}</span>
              </span>
            </div>
          )}
        </div>

        {/* You */}
        <div
          className="relative aspect-[3/4] overflow-hidden rounded-[36px] lg:col-start-3 lg:row-start-1 lg:aspect-auto"
          style={{
            ...enter(150),
            boxShadow: ring('var(--brk-cobalt-400)'),
            background: 'radial-gradient(70% 60% at 50% 40%, color-mix(in oklab, var(--brk-cobalt-500) 16%, transparent), rgba(255,255,255,0.03))',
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
              className="h-full w-full object-cover"
              style={{ transform: 'scaleX(-1)', ...faceStyle }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <div className="flex flex-col items-center gap-4 text-center">
                <div
                  className="grid h-24 w-24 place-items-center rounded-full font-display text-2xl font-extrabold"
                  style={{
                    background: PINK,
                    color: 'var(--brk-bg-ink)',
                    boxShadow: ring(PINK),
                  }}
                >
                  You
                </div>
                <span className={`${chip} text-brk-text-smoke`}>{failed ? 'Camera unavailable' : 'Starting camera…'}</span>
              </div>
            </div>
          )}
          <div className={`absolute bottom-4 left-4 lg:bottom-auto lg:top-4 ${chip}`}>
            You {muted && <MicOff size={13} className="text-[var(--brk-cherry-400)]" />}
          </div>
        </div>

        {/* Controls: below the videos on small screens; on desktop, floating centred under the Playground.
            A wide bar: call time in the left corner, the three actions in the right. */}
        <div className="absolute bottom-[-4.5rem] left-1/2 z-10 w-[calc(100vw-2rem)] max-w-[480px] -translate-x-1/2 lg:bottom-6">
          <div
            className="flex w-full items-center justify-between gap-1.5 rounded-full border border-white/15 bg-[color-mix(in_oklab,var(--brk-bg-ink)_55%,transparent)] p-1.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:gap-2 sm:p-2"
            style={enter(700, 'translateY(16px)')}
          >
            {/* Call length */}
            <div
              className="flex items-center gap-2 rounded-full bg-white/[0.07] py-1.5 pl-3 pr-3.5 sm:py-2 sm:pl-3.5 sm:pr-4"
              aria-label={`Call time ${elapsed}`}
              role="timer"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--brk-cherry-500)]" style={{ animation: 'brkLivePulse 1.4s ease-in-out infinite' }} />
              <span className="font-display text-xl font-extrabold tabular-nums leading-none sm:text-2xl">{elapsed}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <ControlButton label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted((m) => !m)} active={muted}>
                {muted ? <MicOff size={18} /> : <Mic size={18} />}
              </ControlButton>
              <ControlButton label="Report" onClick={openReport} active={reportOpen}>
                <Flag size={18} />
              </ControlButton>
              <button
                type="button"
                onClick={() => endCall('end')}
                aria-label="End call"
                className="flex h-10 items-center gap-2 rounded-full bg-[var(--brk-cherry-500)] px-3.5 text-sm font-bold text-white shadow-[0_8px_24px_-8px_var(--brk-cherry-500)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[var(--brk-cherry-600)] active:translate-y-0 sm:h-12 sm:px-5"
              >
                <PhoneOff size={18} /> <span className="hidden sm:inline">End</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Playground */}
      <aside
        className="mt-20 rounded-[36px] border border-white/10 p-3.5 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl lg:col-start-2 lg:row-start-1 lg:mb-[4.75rem] lg:mt-0 lg:min-h-0"
        style={{
          ...enter(300),
          background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent))',
        }}
      >
        <Playground
          partnerName={person.name}
          onShare={(summary) => setSharing({ id: nextId.current++, summary })}
          onDebate={(d) => setDebates((all) => [...all, d])}
        />
      </aside>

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
    </div>
  );
};
