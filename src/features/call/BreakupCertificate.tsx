/**
 * Breakup Certificate (PRD 6.3): when a call ends without a Keep in Touch, both people get a silly,
 * shareable souvenir: "X and Y officially broke up on <date>. Reason: couldn't agree if cereal is soup."
 *
 * Shown in a Popup: the certificate itself (cream paper, ink outlines, a "NO HARD FEELINGS" stamp
 * that thumps down) next to what happens now (find another table, share, download).
 * Handles only, never real names; no video, locations or save decisions.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import { Check, Download, Lock, LogOut, Share2, Shuffle } from 'lucide-react';
import { Popup } from './Popup';
import { Button } from '../onboarding/components/ui';
import { PINK } from './Playground';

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

const COBALT = 'var(--brk-cobalt-500)';
const INK = 'var(--brk-bg-ink)';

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

/** A shareable PNG of the certificate, drawn on a canvas. */
const drawPng = (lines: { you: string; partner: string; date: string; reason: string; caseNo: string }) => {
  const w = 1080;
  const h = 1350;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--brk-bg-ink').trim() || '#14121c';
  const pink = css.getPropertyValue('--brk-cherry-500').trim() || '#FF3D5E';
  const cream = '#FFF6E8';
  g.fillStyle = ink;
  g.fillRect(0, 0, w, h);
  g.fillStyle = pink;
  g.fillRect(96, 116, w - 176, h - 216);
  g.fillStyle = cream;
  g.strokeStyle = ink;
  g.lineWidth = 8;
  g.fillRect(80, 100, w - 176, h - 216);
  g.strokeRect(80, 100, w - 176, h - 216);
  g.fillStyle = ink;
  g.textAlign = 'center';
  const wrap = (text: string, y: number, size: number, weight = 800, max = w - 300) => {
    g.font = `${weight} ${size}px system-ui, sans-serif`;
    const words = text.split(' ');
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (g.measureText(next).width > max && line) {
        g.fillText(line, w / 2 - 8, y);
        line = word;
        y += size * 1.25;
      } else line = next;
    }
    g.fillText(line, w / 2 - 8, y);
    return y + size * 1.25;
  };
  wrap(`brekup.com · CASE ${lines.caseNo}`, 190, 28, 700);
  wrap('BY THE POWER VESTED IN A THREE-MINUTE TIMER', 280, 26, 700);
  let y = wrap('Officially', 420, 96, 900);
  y = wrap('Broken Up', y - 10, 96, 900);
  y = wrap(`${lines.you}  ×  ${lines.partner}`, y + 60, 64, 900);
  y = wrap(`on ${lines.date}`, y, 34, 600);
  wrap(`Reason: ${lines.reason}`, y + 60, 40, 800);
  g.save();
  g.translate(w - 300, h - 330);
  g.rotate(-0.22);
  g.strokeStyle = pink;
  g.fillStyle = pink;
  g.lineWidth = 8;
  g.strokeRect(-190, -70, 380, 140);
  g.font = '900 48px system-ui, sans-serif';
  g.fillText('NO HARD', 0, -8);
  g.fillText('FEELINGS', 0, 46);
  g.restore();
  g.font = '700 26px system-ui, sans-serif';
  g.fillStyle = ink;
  g.fillText('Strictly platonic. Delightfully brief.', w / 2 - 8, h - 160);
  return c;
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

  // TODO(backend): include the sharer's invite link (PRD 6.3).
  const share = async () => {
    const data = { title: 'Breakup Certificate', text: shareText, url: window.location.origin };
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
    <div className="rounded-xl border-2 px-2 py-2 text-center" style={{ borderColor: INK }}>
      <div className="font-display text-xl font-black leading-none sm:text-[1.7rem]">{value}</div>
      <div className="mt-1 text-[9px] font-bold uppercase leading-tight tracking-wide opacity-70">{label}</div>
    </div>
  );

  return (
    <Popup open={open} onClose={onClose} labelledBy={titleId} width={1040} bleed className="p-5 sm:p-8 md:py-10 md:pl-0 md:pr-12">
      <style>{`
        @keyframes brkCertIn { from { opacity: 0; transform: translateY(24px) rotate(-6deg) scale(0.92) } to { opacity: 1; transform: rotate(-1.5deg) } }
        @keyframes brkStamp { 0% { opacity: 0; transform: rotate(-14deg) scale(2.6) } 60% { opacity: 1; transform: rotate(-14deg) scale(0.92) } 100% { opacity: 1; transform: rotate(-14deg) scale(1) } }
        @keyframes brkHeart { 0%, 100% { transform: translateX(0) rotate(0) } 50% { transform: translateX(var(--dx)) rotate(var(--r)) } }
        @media (prefers-reduced-motion: reduce) { .brk-cert, .brk-cert * { animation: none !important } }
      `}</style>

      <div className="grid items-center gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-12">
        {/* The certificate */}
        <div className="brk-cert relative mx-auto w-full max-w-[480px] pb-2 pr-2 md:-my-20 md:-ml-14 md:mr-0">
          <div
            className="relative rounded-[26px] border-[3px] p-6 sm:p-8"
            style={{
              borderColor: INK,
              background: '#FFF6E8',
              color: INK,
              boxShadow: `10px 10px 0 0 ${PINK}, 0 40px 80px -30px rgba(0,0,0,0.85)`,
              transform: 'rotate(-1.5deg)',
              animation: 'brkCertIn 700ms cubic-bezier(0.22,1,0.36,1) 120ms both',
            }}
          >
            {/* Header row */}
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
              <span className="font-display text-sm normal-case tracking-normal">brekup.com</span>
              <span className="rounded-full border-2 px-2 py-0.5" style={{ borderColor: INK }}>
                Case {caseNo}
              </span>
            </div>

            <p className="mt-5 text-center text-[10px] font-extrabold uppercase tracking-[0.18em] opacity-60">
              By the power vested in a three-minute timer
            </p>
            <h3 className="mt-1 text-center font-display text-[2.6rem] font-black leading-[0.95] tracking-tight sm:text-[3.3rem]">
              Officially
              <br />
              <span className="relative inline-block">
                Broken Up
                {/* Scribbled underline */}
                <svg aria-hidden="true" viewBox="0 0 200 12" className="absolute -bottom-2 left-0 h-3 w-full" preserveAspectRatio="none">
                  <path d="M2 8 C 40 2, 70 12, 110 6 S 170 2, 198 7" fill="none" stroke={PINK} strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h3>

            {/* The couple, split by a broken heart */}
            <div className="mt-7 flex items-center justify-center gap-3 font-display text-2xl font-black sm:text-[1.9rem]">
              <span className="truncate">{you}</span>
              <span aria-hidden="true" className="relative inline-flex text-xl">
                <span className="inline-block" style={{ animation: 'brkHeart 2.4s ease-in-out infinite', ['--dx' as string]: '-3px', ['--r' as string]: '-12deg' }}>
                  💔
                </span>
              </span>
              <span className="truncate">{partner}</span>
            </div>
            <p className="mt-1 text-center text-xs font-semibold opacity-70">parted ways on {date}</p>

            {/* Reason */}
            <div className="mt-4 rounded-2xl border-2 px-3.5 py-3" style={{ borderColor: INK, background: 'white' }}>
              <div className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: PINK }}>
                Grounds for breakup
              </div>
              <p className="mt-1 font-display text-[15px] font-extrabold leading-snug sm:text-lg">{reason.text}</p>
              {reason.debate && (
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-black uppercase">
                  {[
                    { who: you, v: reason.debate.mine },
                    { who: partner, v: reason.debate.theirs },
                  ].map(({ who, v }) => (
                    <span
                      key={who}
                      className="rounded-full border-2 px-2 py-0.5 text-white"
                      style={{ borderColor: INK, background: v === 'yes' ? PINK : COBALT }}
                    >
                      {who} · {v}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {stat(duration(seconds), 'of quality bickering')}
              {stat(debates.length ? `${agreed}/${debates.length}` : '0', 'debates agreed')}
              {stat(String(shares), shares === 1 ? 'post shown' : 'posts shown')}
            </div>
            <p className="mt-2.5 text-center text-[11px] font-bold italic opacity-75">{verdictFor(debates)}</p>

            {/* Signatures */}
            <div className="mt-4 grid grid-cols-2 gap-4 text-[10px] font-bold uppercase tracking-wide opacity-80">
              {[you, partner].map((n) => (
                <div key={n}>
                  <div className="truncate border-b-2 pb-0.5 font-display text-lg font-black normal-case italic tracking-normal" style={{ borderColor: INK }}>
                    {n}
                  </div>
                  <div className="mt-1">Signed, reluctantly</div>
                </div>
              ))}
            </div>

            {/* The stamp */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 right-5 rounded-lg border-[3px] px-3 py-1 text-center font-display text-base font-black uppercase leading-tight tracking-wider mix-blend-multiply"
              style={{
                borderColor: PINK,
                color: PINK,
                outline: `2px solid ${PINK}`,
                outlineOffset: '2px',
                opacity: 0,
                animation: 'brkStamp 520ms cubic-bezier(0.34,1.4,0.64,1) 900ms both',
              }}
            >
              No hard
              <br />
              feelings
            </div>
          </div>
        </div>

        {/* What now */}
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Check size={13} style={{ color: PINK }} /> Call complete · no sequel
          </span>
          <h2 id={titleId} className="mt-4 text-balance font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight sm:text-[3rem]">
            It’s not you.
            <br />
            It’s the timer.
          </h2>
          <p className="mt-3 text-[15px] leading-snug text-brk-text-smoke sm:text-[17px]">
            Not every chat needs a season two. Here’s a souvenir of {duration(seconds)} well spent.
          </p>

          <p className="mt-5 flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-[13px] leading-snug text-brk-text-smoke">
            <Lock size={16} className="mt-0.5 shrink-0 text-brk-text-cream" />
            No Rolodex connection was made. Who saved whom stays private; it never shows on the certificate.
          </p>

          <div className="mt-6">
            <Button onClick={onNext} icon={<Shuffle size={18} />} arrow={false}>
              Find another table
            </Button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={share}
              className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-white/20 text-sm font-bold transition-[background-color,border-color] hover:border-white/40 hover:bg-white/[0.06]"
            >
              {copied ? <Check size={16} /> : <Share2 size={16} />} {copied ? 'Copied!' : 'Share'}
            </button>
            <button
              type="button"
              onClick={download}
              className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-white/20 text-sm font-bold transition-[background-color,border-color] hover:border-white/40 hover:bg-white/[0.06]"
            >
              <Download size={16} /> Download
            </button>
          </div>
          <p className="mt-2.5 text-[11px] leading-snug text-white/45">Handles only. No video, locations or private choices.</p>

          <button
            type="button"
            onClick={onLeave}
            className="-ml-2 mt-3 inline-flex items-center gap-2 rounded-full px-2 py-1.5 text-[13px] text-brk-text-smoke transition-colors hover:text-brk-text-cream"
          >
            <LogOut size={14} /> Leave the lounge
          </button>
        </div>
      </div>
    </Popup>
  );
};
