/**
 * Breakup Certificate (PRD 6.3): when a call ends without a Keep in Touch, both people get a silly,
 * shareable souvenir: "X and Y officially broke up on <date>. Reason: couldn't agree if cereal is soup."
 *
 * Shown in a Popup: the certificate itself (luxury theme: an engraved ivory card with a champagne
 * double frame and a garnet wax seal that presses down) next to what happens now
 * (find another table, share, download).
 * Handles only, never real names; no video, locations or save decisions.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check, Download, HeartCrack, Lock, LogOut, Share2, Shuffle } from 'lucide-react';
import { useSession } from '../../services/session';
import { Popup } from './Popup';
import { Accent, Button } from '../onboarding/components/lux';

export interface Debate {
  question: string;
  mine: 'yes' | 'no';
  theirs: 'yes' | 'no';
}

export interface BreakupCertificateProps {
  open: boolean;
  /** Your handle. */
  you: string;
  /** Their handle. */
  partner: string;
  /** Call length in seconds. */
  seconds: number;
  /** Debates you both voted on, in order. */
  debates: Debate[];
  /** Feed posts shown on the call. */
  shares: number;
  /** Find another table (next person). */
  onNext: () => void;
  /** Leave the lounge. */
  onLeave: () => void;
  /** Escape or a click outside. Defaults to onNext. */
  onClose?: () => void;
}

/** Ink on the ivory card, and a darker taupe that stays legible on it. */
const INK = 'var(--lux-onyx)';
const INK_MUTED = '#6E625A';

const duration = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`);

/** The headline reason, picked from how the debates went. */
const reasonFor = (debates: Debate[]) => {
  const fight = [...debates].reverse().find((d) => d.mine !== d.theirs);
  if (fight) return { text: `Couldn’t agree on “${fight.question}”`, debate: fight };
  if (debates.length) return { text: 'Agreed on literally everything. Deeply suspicious.', debate: debates[debates.length - 1] };
  return { text: 'Ran out of time before running out of things to say.', debate: null };
};

/** One-liner under the stats. */
const verdictFor = (debates: Debate[]) => {
  if (!debates.length) return 'No debates were harmed in the making of this breakup.';
  const agreed = debates.filter((d) => d.mine === d.theirs).length;
  if (agreed === debates.length) return 'Too compatible. Frankly, it was getting weird.';
  if (agreed === 0) return 'Zero common ground. Iconic.';
  return 'Some common ground. Not enough to build a sequel on.';
};

/** Read a theme colour for the canvas (CSS variables don't work there). */
const themeColor = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/** A shareable PNG of the certificate, drawn on a canvas in the same ivory / champagne / garnet look. */
const drawPng = (lines: { you: string; partner: string; date: string; reason: string; caseNo: string }) => {
  const w = 1080;
  const h = 1350;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  const onyx = themeColor('--lux-onyx', '#0A0708');
  const ivory = themeColor('--lux-ivory', '#F3EDE2');
  const champagne = themeColor('--lux-champagne', '#C9A66B');
  const garnet = themeColor('--lux-garnet', '#8E1B32');
  const SERIF = "'Playfair Display', Georgia, serif";
  const LABEL = "'Barlow Condensed', 'Arial Narrow', sans-serif";

  // Onyx surround, ivory card, champagne double frame
  g.fillStyle = onyx;
  g.fillRect(0, 0, w, h);
  const x = 90;
  const y = 90;
  const cw = w - 180;
  const ch = h - 180;
  g.fillStyle = ivory;
  g.fillRect(x, y, cw, ch);
  g.strokeStyle = champagne;
  g.lineWidth = 3;
  g.strokeRect(x + 28, y + 28, cw - 56, ch - 56);
  g.lineWidth = 1.5;
  g.strokeRect(x + 40, y + 40, cw - 80, ch - 80);
  // Corner diamonds
  g.fillStyle = champagne;
  for (const [cx, cy] of [
    [x + 28, y + 28],
    [x + cw - 28, y + 28],
    [x + 28, y + ch - 28],
    [x + cw - 28, y + ch - 28],
  ]) {
    g.save();
    g.translate(cx, cy);
    g.rotate(Math.PI / 4);
    g.fillRect(-9, -9, 18, 18);
    g.restore();
  }

  g.textAlign = 'center';
  const text = (t: string, ty: number, font: string, color: string, spacing = 0) => {
    g.font = font;
    g.fillStyle = color;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
    g.fillText(t, w / 2, ty);
  };
  const wrap = (t: string, ty: number, size: number, font: string, color: string, max = cw - 220) => {
    g.font = font;
    g.fillStyle = color;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px';
    const words = t.split(' ');
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (g.measureText(next).width > max && line) {
        g.fillText(line, w / 2, ty);
        line = word;
        ty += size * 1.3;
      } else line = next;
    }
    g.fillText(line, w / 2, ty);
    return ty + size * 1.3;
  };

  text(`BREKUP.COM  ·  CASE ${lines.caseNo}`, 220, `500 26px ${LABEL}`, onyx, 6);
  text('BY THE POWER VESTED IN A THREE-MINUTE TIMER', 300, `500 24px ${LABEL}`, '#6E625A', 3);
  text('OFFICIALLY', 420, `400 64px ${SERIF}`, onyx, 2);
  text('Broken Up', 530, `italic 400 120px ${SERIF}`, garnet);
  text(lines.you, 645, `italic 400 58px ${SERIF}`, onyx);
  text(lines.partner, 715, `italic 400 58px ${SERIF}`, onyx);
  text(`parted ways on ${lines.date}`, 765, `400 30px ${SERIF}`, '#6E625A');
  g.strokeStyle = champagne;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(w / 2 - 260, 810);
  g.lineTo(w / 2 + 260, 810);
  g.stroke();
  text('GROUNDS FOR BREAKUP', 865, `500 24px ${LABEL}`, garnet, 6);
  wrap(lines.reason, 922, 40, `400 40px ${SERIF}`, onyx);

  // Garnet wax seal
  g.save();
  g.translate(w - 175, h - 185); // on the corner, clear of the text
  g.fillStyle = garnet;
  g.beginPath();
  g.arc(0, 0, 110, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = ivory;
  g.globalAlpha = 0.6;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 92, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = ivory;
  g.font = `500 22px ${LABEL}`;
  g.fillText('NO HARD', 0, -6);
  g.fillText('FEELINGS', 0, 24);
  g.restore();

  text('Strictly platonic. Delightfully brief.', h - 170, `italic 400 30px ${SERIF}`, '#6E625A');
  return c;
};

/** Small champagne diamond, used as an ornament between lines. */
const Ornament: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
    <span className="h-px w-12 bg-lux-champagne opacity-70" />
    <span className="h-1.5 w-1.5 rotate-45 bg-lux-champagne" />
    <span className="h-px w-12 bg-lux-champagne opacity-70" />
  </span>
);

/** Garnet wax seal with "No hard feelings" running round the edge; presses down onto the card. */
const WaxSeal: React.FC = () => {
  const id = useId().replace(/:/g, '');
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-5 -right-4 h-[104px] w-[104px] sm:-right-6 sm:h-[118px] sm:w-[118px]"
      style={{ opacity: 0, animation: 'luxSeal 700ms cubic-bezier(0.22,1,0.36,1) 1000ms both' }}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]">
        <defs>
          <radialGradient id={`${id}-wax`} cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="var(--lux-garnet-hover)" />
            <stop offset="0.7" stopColor="var(--lux-garnet)" />
            <stop offset="1" stopColor="var(--lux-oxblood)" />
          </radialGradient>
          <path id={`${id}-ring`} d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" />
        </defs>
        {/* Slightly irregular wax edge */}
        <path
          d="M60 3 C72 4 79 9 88 13 C99 18 105 27 110 38 C116 49 117 60 115 71 C113 83 106 93 97 101 C88 109 76 115 63 116 C49 117 38 113 28 106 C18 99 10 89 6 77 C2 65 3 52 7 41 C12 29 19 20 30 13 C39 7 49 2 60 3 Z"
          fill={`url(#${id}-wax)`}
        />
        <circle cx="60" cy="60" r="33" fill="none" stroke="var(--lux-ivory)" strokeOpacity="0.45" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="49" fill="none" stroke="var(--lux-ivory)" strokeOpacity="0.3" strokeWidth="0.8" />
        <text fill="var(--lux-ivory)" fillOpacity="0.9" textLength="250" lengthAdjust="spacing" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 9.5 }}>
          <textPath href={`#${id}-ring`}>NO HARD FEELINGS · NO HARD FEELINGS ·</textPath>
        </text>
      </svg>
      <HeartCrack size={26} strokeWidth={1.5} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lux-ivory" />
    </div>
  );
};

export const BreakupCertificate: React.FC<BreakupCertificateProps> = ({ open, you, partner, seconds, debates, shares, onNext, onLeave, onClose = onNext }) => {
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const caseNo = useMemo(() => `BRK-${Math.floor(1000 + Math.random() * 9000)}`, [open]);
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const reason = reasonFor(debates);
  const agreed = debates.filter((d) => d.mine === d.theirs).length;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const shareText = `${you} and ${partner} officially broke up on ${date}. Reason: ${reason.text}`;

  // The link carries one of your unused invites, if you have any left (PRD 6.3).
  const { me } = useSession();
  const invite = me?.profile.inviteCodes.find((c) => !c.used)?.code;
  const share = async () => {
    const data = { title: 'Breakup Certificate', text: shareText, url: `${window.location.origin}/${invite ? `?invite=${invite}` : ''}` };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(`${shareText} ${data.url}`);
      setCopied(true);
    } catch {
      /* share sheet dismissed */
    }
  };

  const download = () => {
    const canvas = drawPng({ you, partner, date, reason: reason.text, caseNo });
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `brekup-certificate-${caseNo}.png`;
    a.click();
  };

  const stat = (value: string, label: string) => (
    <div className="px-1 text-center">
      <div className="font-lux-display text-[1.5rem] italic leading-none sm:text-[1.8rem]" style={{ color: INK }}>
        {value}
      </div>
      <div className="mt-1.5 font-lux-label text-[11px] leading-tight" style={{ color: INK_MUTED }}>
        {label}
      </div>
    </div>
  );

  const secondary =
    'flex h-12 items-center justify-center gap-2 border border-lux-line font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne';

  return (
    <Popup open={open} onClose={onClose} labelledBy={titleId} width={1060} bleed lux className="p-6 sm:p-9 md:py-12 md:pl-0 md:pr-14">
      <style>{`
        @keyframes luxCertIn { from { opacity: 0; transform: translateY(28px) rotate(-3deg) } to { opacity: 1; transform: rotate(-1.2deg) } }
        @keyframes luxSeal { 0% { opacity: 0; transform: scale(1.5) rotate(-24deg) } 100% { opacity: 1; transform: scale(1) rotate(-12deg) } }
        @media (prefers-reduced-motion: reduce) { .lux-cert, .lux-cert * { animation: none !important; opacity: 1 !important } }
      `}</style>

      <div className="grid items-center gap-9 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14">
        {/* The certificate: an ivory card */}
        <div className="lux-cert relative mx-auto w-full max-w-[470px] md:-my-20 md:-ml-12 md:mr-0">
          <div
            className="relative p-3 shadow-[0_50px_90px_-30px_rgba(0,0,0,0.95)]"
            style={{
              background: 'var(--lux-ivory)',
              color: INK,
              transform: 'rotate(-1.2deg)',
              animation: 'luxCertIn 900ms cubic-bezier(0.22,1,0.36,1) 120ms both',
            }}
          >
            {/* Champagne double frame with corner diamonds */}
            <div className="relative border-[1.5px] border-lux-champagne p-1">
              {['-left-[5px] -top-[5px]', '-right-[5px] -top-[5px]', '-bottom-[5px] -left-[5px]', '-bottom-[5px] -right-[5px]'].map((pos) => (
                <span key={pos} aria-hidden="true" className={`absolute h-2 w-2 rotate-45 bg-lux-champagne ${pos}`} />
              ))}
              <div className="border border-lux-champagne px-6 pb-8 pt-6 sm:px-8 sm:pb-9 sm:pt-7" style={{ borderColor: 'color-mix(in srgb, var(--lux-champagne) 60%, transparent)' }}>
                {/* Header row */}
                <div className="flex items-center justify-between font-lux-label text-[11px]" style={{ color: INK_MUTED }}>
                  <span>brekup.com</span>
                  <span>Case {caseNo}</span>
                </div>

                <p className="mt-6 text-center font-lux-label text-[11px]" style={{ color: INK_MUTED }}>
                  By the power vested in a three-minute timer
                </p>
                <h3 className="mt-3 text-center">
                  <span className="block font-lux-display text-[1.7rem] uppercase leading-none tracking-[0.06em] sm:text-[2rem]">Officially</span>
                  <span className="mt-1 block font-lux-display text-[3.1rem] italic leading-[1] tracking-[-0.02em] text-lux-garnet sm:text-[3.8rem]">
                    Broken Up
                  </span>
                </h3>
                <Ornament className="mt-4" />

                {/* The couple */}
                <div className="mt-5 flex flex-col items-center gap-2.5 text-center font-lux-display text-[1.3rem] italic leading-none sm:text-[1.5rem]">
                  <span>{you}</span>
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-lux-garnet" />
                  <span>{partner}</span>
                </div>
                <p className="mt-2 text-center font-lux-display text-[13px]" style={{ color: INK_MUTED }}>
                  parted ways on {date}
                </p>

                {/* Reason */}
                <div className="mt-6 border-y py-4 text-center" style={{ borderColor: 'color-mix(in srgb, var(--lux-champagne) 55%, transparent)' }}>
                  <div className="font-lux-label text-[11px] text-lux-garnet">Grounds for breakup</div>
                  <p className="mt-2 font-lux-display text-[1.05rem] leading-snug sm:text-[1.15rem]">{reason.text}</p>
                  {reason.debate && (
                    <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                      {[
                        { who: you, v: reason.debate.mine },
                        { who: partner, v: reason.debate.theirs },
                      ].map(({ who, v }) => (
                        <span
                          key={who}
                          className={`border px-2 py-0.5 font-lux-label text-[11px] ${v === 'yes' ? 'border-lux-garnet bg-lux-garnet text-lux-ivory' : ''}`}
                          style={v === 'yes' ? undefined : { borderColor: INK, color: INK }}
                        >
                          {who} · {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-3 divide-x divide-lux-champagne">
                  {stat(duration(seconds), 'of quality bickering')}
                  {stat(debates.length ? `${agreed}/${debates.length}` : '0', 'debates agreed')}
                  {stat(String(shares), shares === 1 ? 'post shown' : 'posts shown')}
                </div>
                <p className="mt-3 text-center font-lux-display text-[13px] italic" style={{ color: INK_MUTED }}>
                  {verdictFor(debates)}
                </p>

                {/* Signatures */}
                <div className="mt-6 grid grid-cols-2 gap-6 pr-16 sm:pr-20">
                  {[you, partner].map((n) => (
                    <div key={n}>
                      <div className="truncate border-b pb-1 font-lux-display text-[0.95rem] italic" style={{ borderColor: INK }}>
                        {n}
                      </div>
                      <div className="mt-1.5 font-lux-label text-[11px]" style={{ color: INK_MUTED }}>
                        Signed, reluctantly
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <WaxSeal />
          </div>
        </div>

        {/* What now */}
        <div>
          <span className="inline-flex items-center gap-2 border border-lux-line-soft px-3 py-1.5 font-lux-label text-[12px] text-lux-taupe">
            <Check size={13} strokeWidth={1.5} className="text-lux-champagne" /> Call complete · no sequel
          </span>
          <h2 id={titleId} className="mt-6 font-lux-display text-[2.4rem] uppercase leading-[0.95] tracking-[-0.035em] sm:text-[3.2rem]">
            It’s not you.
            <br />
            <Accent>It’s the timer.</Accent>
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-lux-taupe sm:text-[16px]">
            Not every chat needs a season two. Here’s a souvenir of {duration(seconds)} well spent.
          </p>

          <p className="mt-6 flex gap-3 border-l border-lux-champagne bg-[color-mix(in_srgb,var(--lux-oxblood)_55%,transparent)] py-3 pl-4 pr-4 text-[13px] leading-relaxed text-lux-taupe">
            <Lock size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-lux-champagne" />
            No Rolodex connection was made. Who saved whom stays private; it never shows on the certificate.
          </p>

          <div className="mt-7">
            <Button onClick={onNext} icon={<Shuffle size={17} strokeWidth={1.5} />} arrow={false}>
              Find another table
            </Button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={share} className={secondary}>
              {copied ? <Check size={15} strokeWidth={1.5} /> : <Share2 size={15} strokeWidth={1.5} />} {copied ? 'Copied' : 'Share'}
            </button>
            <button type="button" onClick={download} className={secondary}>
              <Download size={15} strokeWidth={1.5} /> Download
            </button>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-lux-taupe">Handles only. No video, locations or private choices.</p>

          <button
            type="button"
            onClick={onLeave}
            className="mt-5 inline-flex items-center gap-2 py-1.5 font-lux-label text-[12px] text-lux-taupe transition-colors duration-300 hover:text-lux-ivory"
          >
            <LogOut size={14} strokeWidth={1.5} /> Leave the lounge
          </button>
        </div>
      </div>
    </Popup>
  );
};