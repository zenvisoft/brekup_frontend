/**
 * Platonic Rolodex: the people you both tapped Keep in Touch with. Built from the PRD:
 *  - A mutual Keep in Touch adds you to each other's Rolodex (4.6, KIT-1).
 *  - No chat. You can only drop anonymous notes or send memes: Ghost-Free Friending (4.6, ROL-1, D6).
 *  - No social handles are ever exchanged (D6), and notes pass the safety filter first (5.3).
 *  - A protected screen: no screenshots in the native apps, a watermark with your anonymous ID on web (5.5).
 *  - Only anonymous handles are ever shown (6.3).
 * Same look as the Vault: dark glass panels, cream neobrutal cards, pointer-following glow behind.
 */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowDownAZ,
  ChevronDown,
  ChevronUp,
  Flag,
  Image as ImageIcon,
  Lock,
  Mail,
  PenLine,
  Search,
  Send,
  Sparkles,
  StickyNote,
  UserMinus,
  X,
} from 'lucide-react';
import type { AppPage } from '../shell/TopNav';
import { NEO_CSS, POP } from '../call/neo';
import { FluidGlow } from '../call/FluidGlow';
import { Popup } from '../call/Popup';
import { Button } from '../onboarding/components/ui';
import { readVault } from '../vault/vaultStore';

const PINK = 'var(--brk-cherry-500)';
const COBALT = 'var(--brk-cobalt-400)';
const INK = 'var(--brk-bg-ink)';
const CREAM = '#FFF6E8';
const BOING = 'cubic-bezier(0.34,1.56,0.64,1)';

/** Notes are short on purpose: a postcard, not a chat. TODO(product): confirm the limit. */
const NOTE_MAX = 140;
/** No contact for this long and a card counts as "gone quiet". */
const QUIET_AFTER = 14;

const MIN = 60_000;
const DAY = 86_400_000;
const now = Date.now();

type Drop = { id: string; from: 'me' | 'them'; kind: 'note' | 'meme'; text: string; media?: string; at: number };
type Friend = {
  id: string;
  handle: string;
  /** Vibe zone and mood you matched on. */
  vibe: string;
  mood: string;
  /** The debate you argued on the call, and how you each voted. */
  debate: string;
  verdict: string;
  metAt: number;
  drops: Drop[];
  unread: number;
  /** Private memory jot. Only you see it. */
  memo: string;
};

// TODO(backend): GET /me/rolodex. Demo people until Keep in Touch is wired to the API.
// Placeholder pictures from picsum.photos.
const DEMO: Friend[] = [
  {
    id: 'f1', handle: 'Electric Kiwi #519', vibe: 'Chaotic energy', mood: 'Bored', debate: 'Is texting “K” grounds for a breakup?', verdict: 'You: Yes · Them: No', metAt: now - 2 * DAY, unread: 2, memo: 'Owns 3 cats named after cheeses.',
    drops: [
      { id: 'a1', from: 'them', kind: 'note', text: 'Still thinking about your “K is violence” closing argument. Ten out of ten.', at: now - 2 * DAY + 20 * MIN },
      { id: 'a2', from: 'me', kind: 'meme', text: 'Exhibit A', media: 'https://picsum.photos/seed/brk-cat/480/380', at: now - DAY },
      { id: 'a3', from: 'them', kind: 'meme', text: 'Counter-exhibit', media: 'https://picsum.photos/seed/brk-duck/480/420', at: now - 5 * 3_600_000 },
      { id: 'a4', from: 'them', kind: 'note', text: 'k.', at: now - 4 * 3_600_000 },
    ],
  },
  {
    id: 'f2', handle: 'Neon Mango #412', vibe: 'Late-night deep', mood: 'Philosophical', debate: 'Is cereal technically a cold soup?', verdict: 'You: Yes · Them: Yes', metAt: now - 9 * DAY, unread: 0, memo: 'Thinks the moon is overrated. Wrong but charming.',
    drops: [
      { id: 'b1', from: 'me', kind: 'note', text: 'Bought soup spoons for my cereal. You did this to me.', at: now - 8 * DAY },
      { id: 'b2', from: 'them', kind: 'note', text: 'Welcome to the broth side.', at: now - 6 * DAY },
    ],
  },
  {
    id: 'f3', handle: 'Velvet Comet #77', vibe: 'Mellow', mood: 'Need a laugh', debate: 'Is pineapple on pizza a dealbreaker?', verdict: 'You: No · Them: Yes', metAt: now - 24 * DAY, unread: 0, memo: '',
    drops: [{ id: 'c1', from: 'them', kind: 'meme', text: 'Kettle cuisine', media: 'https://picsum.photos/seed/brk-kettle/480/300', at: now - 22 * DAY }],
  },
  {
    id: 'f4', handle: 'Quiet Thunder #3', vibe: 'Chaotic energy', mood: 'Gaming', debate: 'Are naps a personality trait?', verdict: 'You: Yes · Them: Yes', metAt: now - 4 * DAY, unread: 1, memo: 'Speedruns cooking games. Burns real toast.',
    drops: [{ id: 'd1', from: 'them', kind: 'note', text: 'Napped for 3 hours in your honour.', at: now - 3 * 3_600_000 }],
  },
  {
    id: 'f5', handle: 'Amber Pixel #88', vibe: 'Mellow', mood: 'Venting', debate: 'Should socks be worn in bed?', verdict: 'You: No · Them: No', metAt: now - 31 * DAY, unread: 0, memo: '',
    drops: [],
  },
  {
    id: 'f6', handle: 'Bubblegum Oracle #21', vibe: 'Late-night deep', mood: 'Philosophical', debate: 'Is a hot dog a sandwich?', verdict: 'You: No · Them: Yes', metAt: now - 12 * 3_600_000, unread: 0, memo: '',
    drops: [{ id: 'e1', from: 'me', kind: 'note', text: 'A hot dog is a taco. Final answer. Goodnight.', at: now - 11 * 3_600_000 }],
  },
];

// Memes to send when the Vault is empty. TODO(backend): GET /me/vault.
const FALLBACK_MEMES = [
  { id: 'm1', text: 'Me pretending to understand my budget', media: 'https://picsum.photos/seed/brk-cat/320/260' },
  { id: 'm2', text: 'Senior duck. Junior attitude.', media: 'https://picsum.photos/seed/brk-duck/320/260' },
  { id: 'm3', text: 'Hotel kettle dinner', media: 'https://picsum.photos/seed/brk-kettle/320/260' },
  { id: 'm4', text: 'Their 2am song', media: 'https://picsum.photos/seed/brk-vinyl2/320/260' },
];

// TODO(backend): the member's anonymous viewer ID, for the watermark.
const VIEWER_ID = 'BRK·207·SOLAR';

type Filter = 'all' | 'unread' | 'quiet';

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / MIN);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d}d ago`;
};
const lastAt = (f: Friend) => Math.max(f.metAt, ...f.drops.map((d) => d.at));
const isQuiet = (f: Friend) => Date.now() - lastAt(f) > QUIET_AFTER * DAY;
const initials = (handle: string) => handle.split(' ').map((w) => w[0]).slice(0, 2).join('');
/** Rolodex tab letter, from the handle. */
const letterOf = (handle: string) => handle[0].toUpperCase();
/** Stable pink/cobalt per person. */
const popFor = (id: string) => POP[[...id].reduce((s, c) => s + c.charCodeAt(0), 0) % POP.length];

/**
 * Catches handles, links, emails and phone numbers. Brekup never lets contact details change hands (D6).
 * TODO(backend): the server runs the real check plus the safety API (5.3); this is only a friendly early warning.
 */
const leaksContact = (s: string) =>
  /@\w{2,}|https?:\/\/|www\.|\.(com|in|io|me|net|org)\b|(\d[\s-]?){7,}|\b(insta|ig|snap|whatsapp|telegram|discord)\b/i.test(s);

/** Tiled, faint "your ID" watermark over protected media (PRD 5.5, web deterrent). */
const watermark = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='90'><text x='0' y='55' transform='rotate(-18 90 45)' font-family='monospace' font-size='11' font-weight='700' fill='white' fill-opacity='0.28'>${VIEWER_ID}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const Watermark: React.FC = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: watermark }} />
);

/** Dark glass panel, same as the Vault's. */
const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <section
    className={`rounded-[28px] border border-white/10 ${className}`}
    style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent))' }}
  >
    {children}
  </section>
);

/** Round initials badge, ink outline. */
const Avatar: React.FC<{ friend: Friend; size?: number }> = ({ friend, size = 44 }) => (
  <span
    className="grid shrink-0 place-items-center rounded-full border-[3px] font-display font-black text-white"
    style={{ width: size, height: size, fontSize: size * 0.34, borderColor: INK, background: popFor(friend.id) }}
    aria-hidden="true"
  >
    {initials(friend.handle)}
  </span>
);

/** Little ink-outlined sticker. */
const Sticker: React.FC<{ bg: string; tilt?: number; children: React.ReactNode }> = ({ bg, tilt = 2, children }) => (
  <span
    className="inline-flex shrink-0 items-center gap-1 rounded-md border-2 px-1.5 py-0.5 text-[10px] font-black uppercase text-white"
    style={{ borderColor: INK, background: bg, transform: `rotate(${tilt}deg)` }}
  >
    {children}
  </span>
);

/** Preview of the latest thing that changed hands. */
const lastLine = (f: Friend) => {
  const d = f.drops[f.drops.length - 1];
  if (!d) return 'Nothing yet. Someone has to go first.';
  const who = d.from === 'me' ? 'You' : 'They';
  return d.kind === 'meme' ? `${who} sent a meme: “${d.text}”` : `${who}: “${d.text}”`;
};

export interface RolodexPageProps {
  onNavigate?: (page: AppPage) => void;
}

export const RolodexPage: React.FC<RolodexPageProps> = ({ onNavigate }) => {
  const [friends, setFriends] = useState<Friend[]>(DEMO);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const sorted = useMemo(() => [...friends].sort((a, b) => a.handle.localeCompare(b.handle)), [friends]);
  const unreadTotal = friends.reduce((s, f) => s + f.unread, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (f) =>
        (filter === 'all' || (filter === 'unread' ? f.unread > 0 : isQuiet(f))) &&
        (!q || [f.handle, f.debate, f.vibe, f.mood, f.memo].some((s) => s.toLowerCase().includes(q)))
    );
  }, [sorted, filter, query]);

  const open = friends.find((f) => f.id === openId) ?? null;

  const openCard = (id: string) => {
    setOpenId(id);
    // TODO(backend): POST /rolodex/:id/read
    setFriends((all) => all.map((f) => (f.id === id ? { ...f, unread: 0 } : f)));
  };
  const update = (id: string, change: (f: Friend) => Friend) => setFriends((all) => all.map((f) => (f.id === id ? change(f) : f)));
  // TODO(backend): DELETE /rolodex/:id. Quiet removal: the other person is not told.
  const remove = (id: string) => {
    setFriends((all) => all.filter((f) => f.id !== id));
    setOpenId(null);
  };

  const enter = (i: number) => ({ animation: `brkRolIn 600ms cubic-bezier(0.22,1,0.36,1) ${i * 70}ms both` });

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        ${NEO_CSS}
        @keyframes brkRolIn { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        @keyframes brkCardIn { from { opacity: 0; transform: translateY(26px) rotate(var(--tilt)) scale(0.94) } to { opacity: 1; transform: none } }
        @keyframes brkDropIn { from { opacity: 0; transform: translateY(12px) scale(0.9) rotate(var(--tilt)) } to { opacity: 1; transform: rotate(var(--tilt)) } }
        @keyframes brkPing { 0%, 100% { transform: scale(1) rotate(-6deg) } 50% { transform: scale(1.12) rotate(4deg) } }
        .brk-card-in { animation: brkCardIn 650ms ${BOING} both }
        .brk-drop { animation: brkDropIn 420ms ${BOING} both }
        .brk-ping { animation: brkPing 1.6s ease-in-out infinite }
        .brk-wheel-card { transition: transform 520ms ${BOING}, opacity 300ms ease, filter 300ms ease }
        @media (prefers-reduced-motion: reduce) { .brk-rolodex *, .brk-rolodex-popup * { animation: none !important; transition: none !important } }
      `}</style>

      <FluidGlow color={PINK} />

      <div className="brk-rolodex relative flex flex-col gap-6">
        {/* ── Hero: intro + the spinning rolodex ─────────────────── */}
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
          <div style={enter(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-brk-text-smoke">
              <Lock size={13} /> Protected screen · no screenshots
            </span>
            <h1 className="mt-4 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.1rem]">
              The Rolodex.
              <br />
              <span style={{ color: PINK }}>Ghost-free friends.</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-brk-text-smoke">
              Everyone here tapped <b className="text-brk-text-cream">Keep in touch</b> right back. No DMs, no handles, no “wyd”. Just tiny notes and
              well-aimed memes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={18} />} arrow={false} className="!w-auto">
                Meet someone new
              </Button>
              <Button variant="secondary" onClick={() => onNavigate?.('vault')} icon={<ImageIcon size={18} />} arrow={false} className="!w-auto">
                Meme Vault
              </Button>
            </div>
          </div>

          <div style={enter(1)}>
            <Wheel friends={sorted} unreadTotal={unreadTotal} onOpen={openCard} />
          </div>
        </div>

        {/* ── Toolbar: search, filters ───────────────────────────── */}
        <div style={enter(2)}>
          <Panel className="p-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3.5 text-sm focus-within:border-white/30">
                <Search size={15} className="shrink-0 text-brk-text-smoke" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search people, debates, your jots"
                  aria-label="Search your Rolodex"
                  className="min-w-0 flex-1 bg-transparent placeholder:text-brk-text-smoke focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="text-brk-text-smoke hover:text-brk-text-cream">
                    <X size={14} />
                  </button>
                )}
              </label>
              <div role="group" aria-label="Filter" className="flex gap-1 rounded-full border border-white/10 bg-black/20 p-1">
                {(
                  [
                    ['all', `Everyone · ${friends.length}`],
                    ['unread', `New mail · ${unreadTotal}`],
                    ['quiet', 'Gone quiet'],
                  ] as [Filter, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className={`h-8 flex-1 whitespace-nowrap rounded-full px-3 text-xs font-bold transition-colors sm:flex-none ${
                      filter === key ? 'text-white' : 'text-brk-text-smoke hover:text-brk-text-cream'
                    }`}
                    style={filter === key ? { background: PINK } : undefined}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        {/* ── The cards, under their letter tabs ─────────────────── */}
        {shown.length === 0 ? (
          <Panel className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-16 w-16 -rotate-6 place-items-center rounded-2xl border-[3px]" style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `6px 6px 0 0 ${PINK}` }}>
              <ArrowDownAZ size={28} strokeWidth={2.5} />
            </span>
            <p className="mt-5 font-display text-xl font-extrabold">
              {friends.length === 0 ? 'Your Rolodex is a blank slate.' : filter === 'unread' && !query ? 'Inbox zero. Look at you.' : 'Nobody fits that.'}
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-brk-text-smoke">
              {friends.length === 0
                ? 'When a call ends and you both tap Keep in touch, they land here. Go find your people.'
                : filter === 'unread' && !query
                  ? 'No unread notes or memes. Maybe send one first?'
                  : 'Try another search or filter.'}
            </p>
            {friends.length === 0 && (
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={18} />} arrow={false} className="mt-6 !w-auto">
                Find a table
              </Button>
            )}
          </Panel>
        ) : (
          <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((f, i) => (
              <FriendTile
                key={f.id}
                friend={f}
                index={i}
                // The first card of each letter wears its index tab.
                tab={i === 0 || letterOf(shown[i - 1].handle) !== letterOf(f.handle) ? letterOf(f.handle) : undefined}
                onOpen={() => openCard(f.id)}
              />
            ))}
          </div>
        )}

        {/* ── Fine print ─────────────────────────────────────────── */}
        <div style={enter(4)} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[12px] text-brk-text-smoke">
          <span className="flex items-center gap-1.5">
            <Lock size={13} /> Handles only. Nobody here knows your name, and that’s the point.
          </span>
          <span>Notes and memes pass a safety check before they land. Swapping socials, numbers or links gets bounced.</span>
        </div>
      </div>

      <FriendDialog friend={open} onClose={() => setOpenId(null)} onUpdate={update} onRemove={remove} />
    </div>
  );
};

/* ───────────────────────────── The wheel ───────────────────────────── */

/** A real rolodex: cards fanned round a spindle. Flip with the arrows, the wheel or the arrow keys. */
const Wheel: React.FC<{ friends: Friend[]; unreadTotal: number; onOpen: (id: string) => void }> = ({ friends, unreadTotal, onOpen }) => {
  const [at, setAt] = useState(0);
  const last = useRef(0);
  const n = friends.length;
  const flip = (dir: number) => n && setAt((i) => (i + dir + n) % n);

  useEffect(() => {
    if (at >= n) setAt(0);
  }, [n, at]);

  if (n === 0) return null;
  const current = friends[Math.min(at, n - 1)];

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div
        className="relative h-[300px] outline-none [perspective:900px]"
        tabIndex={0}
        role="group"
        aria-roledescription="rolodex"
        aria-label={`Card ${at + 1} of ${n}: ${current.handle}. Use up and down arrows to flip.`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') (e.preventDefault(), flip(1));
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') (e.preventDefault(), flip(-1));
          if (e.key === 'Enter') onOpen(current.id);
        }}
        onWheel={(e) => {
          // One flip per gesture, not one per wheel tick.
          if (Date.now() - last.current < 260 || Math.abs(e.deltaY) < 8) return;
          last.current = Date.now();
          flip(e.deltaY > 0 ? 1 : -1);
        }}
      >
        {friends.map((f, i) => {
          // Shortest way round the wheel.
          let d = i - at;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          // Upcoming cards stack up behind; flipped ones fold forward over the spindle.
          const hidden = d > 3 || d < -1;
          return (
            <div
              key={f.id}
              className="brk-wheel-card absolute inset-x-4 top-6 origin-bottom"
              aria-hidden={d !== 0}
              style={{
                zIndex: 10 - Math.abs(d),
                opacity: hidden || d < 0 ? 0 : 1,
                filter: d > 0 ? `brightness(${1 - d * 0.16})` : 'none',
                transform: d < 0 ? 'translateY(40px) rotateX(-75deg) scale(0.8)' : `translateY(${d * -18}px) scale(${1 - d * 0.05})`,
                pointerEvents: d === 0 ? 'auto' : 'none',
              }}
            >
              <WheelCard friend={f} slot={i % 4} onOpen={() => onOpen(f.id)} live={d === 0} />
            </div>
          );
        })}

        {/* Spindle */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-3 z-20 flex items-center">
          <span className="h-7 w-7 rounded-full border-[3px]" style={{ borderColor: INK, background: COBALT }} />
          <span className="h-3 flex-1 border-y-[3px]" style={{ borderColor: INK, background: CREAM }} />
          <span className="h-7 w-7 rounded-full border-[3px]" style={{ borderColor: INK, background: PINK }} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brk-text-smoke">
          {String(at + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          {unreadTotal > 0 && <span style={{ color: PINK }}> · {unreadTotal} unread</span>}
        </span>
        <div className="flex gap-2">
          {[
            [-1, ChevronUp, 'Previous card'],
            [1, ChevronDown, 'Next card'],
          ].map(([dir, Icon, label]) => {
            const I = Icon as typeof ChevronUp;
            return (
              <button
                key={label as string}
                type="button"
                onClick={() => flip(dir as number)}
                aria-label={label as string}
                className="brk-neo-btn grid h-10 w-10 place-items-center rounded-full border-[3px]"
                style={{ borderColor: INK, background: CREAM, color: INK }}
              >
                <I size={18} strokeWidth={3} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** The index card on the wheel: tab letter, who, how you met, the latest drop. */
const WheelCard: React.FC<{ friend: Friend; slot: number; live: boolean; onOpen: () => void }> = ({ friend, slot, live, onOpen }) => (
  <div className="relative pt-5">
    {/* Index tab */}
    <span
      className="absolute top-0 grid h-7 w-14 place-items-center rounded-t-lg border-[3px] border-b-0 font-display text-sm font-black"
      // Tabs step across the top so the ones behind peek out, like a real rolodex.
      style={{ left: 20 + slot * 64, borderColor: INK, background: popFor(friend.id), color: 'white' }}
    >
      {letterOf(friend.handle)}
    </span>
    <button
      type="button"
      onClick={onOpen}
      tabIndex={live ? 0 : -1}
      className="block h-[200px] w-full overflow-hidden rounded-2xl border-[3px] p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brk-cobalt-400"
      style={{
        borderColor: INK,
        color: INK,
        // Ruled index-card lines.
        background: `repeating-linear-gradient(to bottom, transparent 0 27px, color-mix(in oklab, var(--brk-cobalt-400) 22%, transparent) 27px 28px), ${CREAM}`,
        boxShadow: live ? `8px 8px 0 0 ${popFor(friend.id)}` : 'none',
      }}
    >
      <div className="flex items-center gap-3">
        <Avatar friend={friend} size={44} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-lg font-black leading-tight">{friend.handle}</div>
          <div className="truncate text-[11px] font-extrabold uppercase tracking-wide opacity-60">
            {friend.vibe} · met {ago(friend.metAt)}
          </div>
        </div>
        {friend.unread > 0 && (
          <span className="brk-ping">
            <Sticker bg={PINK} tilt={0}>
              <Mail size={11} strokeWidth={3} /> {friend.unread} new
            </Sticker>
          </span>
        )}
      </div>
      <p className="mt-3 line-clamp-1 text-[12px] font-bold opacity-70">Argued: {friend.debate}</p>
      <p className="mt-1 line-clamp-2 font-display text-[15px] font-bold leading-[28px]">{lastLine(friend)}</p>
    </button>
  </div>
);

/* ───────────────────────────── Grid tile ───────────────────────────── */

const FriendTile: React.FC<{ friend: Friend; index: number; tab?: string; onOpen: () => void }> = ({ friend: f, index, tab, onOpen }) => {
  const quiet = isQuiet(f);
  const memes = f.drops.filter((d) => d.kind === 'meme').length;
  const notes = f.drops.length - memes;
  return (
    <div className="brk-card-in relative flex flex-col pb-2 pr-2 pt-7" style={{ ['--tilt' as string]: `${index % 2 ? 3 : -3}deg`, animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <article className="brk-neo relative flex-1 rounded-2xl border-[3px]" style={{ borderColor: INK, background: CREAM, color: INK, ['--pop' as string]: popFor(f.id) } as React.CSSProperties}>
        {tab && (
          <span
            aria-hidden="true"
            className="absolute -top-[31px] left-4 grid h-7 min-w-[3rem] place-items-center rounded-t-lg border-[3px] border-b-0 px-2 font-display text-sm font-black text-white"
            style={{ borderColor: INK, background: popFor(f.id) }}
          >
            {tab}
          </span>
        )}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${f.handle}${f.unread ? `, ${f.unread} unread` : ''}`}
          className="flex h-full w-full flex-col p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brk-cobalt-400"
        >
          <header className="flex items-start gap-3">
            <Avatar friend={f} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-[17px] font-black leading-tight">{f.handle}</div>
              <div className="truncate text-[11px] font-extrabold uppercase tracking-wide opacity-55">
                {f.vibe} · {f.mood}
              </div>
            </div>
            {f.unread > 0 ? (
              <Sticker bg={PINK}>{f.unread} new</Sticker>
            ) : quiet ? (
              <Sticker bg="var(--brk-cobalt-500)" tilt={-3}>
                Gone quiet
              </Sticker>
            ) : null}
          </header>

          <div className="mt-3 rounded-xl border-2 bg-white px-3 py-2" style={{ borderColor: INK }}>
            <div className="text-[10px] font-black uppercase tracking-wider opacity-50">Met over</div>
            <p className="line-clamp-2 text-[13px] font-bold leading-snug">{f.debate}</p>
          </div>

          <p className="mt-3 line-clamp-2 flex-1 text-[13px] font-semibold leading-snug opacity-75">{lastLine(f)}</p>

          <footer className="mt-3 flex items-center gap-3 border-t-2 border-dashed pt-2.5 text-[11px] font-bold" style={{ borderColor: INK }}>
            <span className="flex items-center gap-1">
              <StickyNote size={12} strokeWidth={2.5} /> {notes}
            </span>
            <span className="flex items-center gap-1">
              <ImageIcon size={12} strokeWidth={2.5} /> {memes}
            </span>
            <span className="ml-auto opacity-55">{f.drops.length ? `Last drop ${ago(lastAt(f))}` : `Met ${ago(f.metAt)}`}</span>
          </footer>
        </button>
      </article>
    </div>
  );
};

/* ───────────────────────────── The card, opened ───────────────────────────── */

type Mode = 'note' | 'meme';
type Danger = null | 'remove' | 'report' | 'reported';

/** One person: how you met, the mailbox of notes and memes, your private jot, and the exits. */
const FriendDialog: React.FC<{
  friend: Friend | null;
  onClose: () => void;
  onUpdate: (id: string, change: (f: Friend) => Friend) => void;
  onRemove: (id: string) => void;
}> = ({ friend, onClose, onUpdate, onRemove }) => {
  const titleId = useId();
  const [mode, setMode] = useState<Mode>('note');
  const [draft, setDraft] = useState('');
  const [danger, setDanger] = useState<Danger>(null);
  const [editingMemo, setEditingMemo] = useState(false);
  const mailRef = useRef<HTMLOListElement>(null);

  // Keep the last person around while the popup animates closed.
  const [shown, setShown] = useState(friend);
  useEffect(() => {
    if (friend) setShown(friend);
  }, [friend]);

  // Fresh state for each person opened.
  useEffect(() => {
    setMode('note');
    setDraft('');
    setDanger(null);
    setEditingMemo(false);
  }, [friend?.id]);

  // Newest drop in view.
  useEffect(() => {
    const el = mailRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown?.drops.length, friend?.id]);

  // Memes you can send: your Vault, or a starter pack if it's empty.
  const memes = useMemo(() => {
    const vault = readVault<{ id: string; text?: string; media?: string }>()
      .filter((v) => v.media)
      .map((v) => ({ id: v.id, text: String(v.text ?? 'A meme'), media: v.media as string }));
    return vault.length ? vault.slice(0, 8) : FALLBACK_MEMES;
  }, [friend?.id]);

  if (!shown) return null;
  const f = shown;
  const blocked = leaksContact(draft);
  const pop = popFor(f.id);

  // TODO(backend): POST /rolodex/:id/drops. Runs the safety API first (PRD 5.3).
  const drop = (d: Omit<Drop, 'id' | 'at' | 'from'>) =>
    onUpdate(f.id, (p) => ({ ...p, drops: [...p.drops, { ...d, id: `x${Date.now()}`, from: 'me', at: Date.now() }] }));

  const sendNote = () => {
    const text = draft.trim();
    if (!text || blocked) return;
    drop({ kind: 'note', text });
    setDraft('');
  };

  return (
    <Popup open={!!friend} onClose={onClose} labelledBy={titleId} width={640}>
      <div className="brk-rolodex-popup">
        {/* Header */}
        <div className="flex items-start gap-3">
          <Avatar friend={f} size={52} />
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate font-display text-2xl font-extrabold leading-tight tracking-tight">
              {f.handle}
            </h2>
            <p className="mt-0.5 text-[13px] text-brk-text-smoke">
              {f.vibe} · {f.mood} · in your Rolodex since {ago(f.metAt)}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 transition-colors hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        {/* How it started: a ticket stub */}
        <div className="relative mt-5 flex overflow-hidden rounded-2xl border-[3px]" style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `6px 6px 0 0 ${COBALT}` }}>
          <div className="min-w-0 flex-1 p-3.5">
            <div className="text-[10px] font-black uppercase tracking-wider opacity-50">How it started</div>
            <p className="mt-0.5 font-display text-[15px] font-black leading-snug">{f.debate}</p>
            <p className="mt-1 text-[12px] font-bold opacity-60">{f.verdict}</p>
          </div>
          <div className="flex w-24 shrink-0 flex-col items-center justify-center border-l-[3px] border-dashed px-2 text-center" style={{ borderColor: INK }}>
            <span className="font-display text-2xl font-black leading-none">180s</span>
            <span className="mt-1 text-[9px] font-black uppercase tracking-wider opacity-55">then both said keep</span>
          </div>
        </div>

        {/* Mailbox */}
        <div className="mt-6 flex items-center justify-between">
          <p className="font-display text-base font-extrabold">The mailbox</p>
          <span className="text-[11px] text-brk-text-smoke">Notes and memes only. That’s the whole deal.</span>
        </div>
        <ol ref={mailRef} className="mt-3 flex max-h-[34vh] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-black/25 p-3.5 [scrollbar-width:thin]">
          {f.drops.length === 0 && (
            <li className="py-6 text-center text-sm text-brk-text-smoke">Empty. Break the silence with a note or your best meme.</li>
          )}
          {f.drops.map((d, i) => {
            const mine = d.from === 'me';
            const tilt = mine ? (i % 2 ? 1.5 : -1) : i % 2 ? -1.5 : 1;
            return (
              <li key={d.id} className={`brk-drop flex flex-col ${mine ? 'items-end' : 'items-start'}`} style={{ ['--tilt' as string]: `${tilt}deg`, animationDelay: `${Math.min(i, 6) * 40}ms` }}>
                <div
                  className="max-w-[80%] rounded-xl border-[3px] p-2.5"
                  style={{ borderColor: INK, background: mine ? CREAM : 'white', color: INK, boxShadow: `4px 4px 0 0 ${mine ? PINK : COBALT}` }}
                >
                  {d.kind === 'meme' && d.media && (
                    <div className="relative mb-2 overflow-hidden rounded-lg border-2" style={{ borderColor: INK }}>
                      <img src={d.media} alt="" className="max-h-44 w-full object-cover" />
                      <Watermark />
                    </div>
                  )}
                  <p className={`leading-snug ${d.kind === 'note' ? 'font-display text-[15px] font-bold' : 'text-[12px] font-bold opacity-70'}`}>{d.text}</p>
                </div>
                <span className="mt-1.5 px-1 text-[10px] text-white/45">
                  {mine ? 'You' : 'Them'} · {ago(d.at)}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Composer */}
        <div className="mt-4">
          <div role="tablist" aria-label="What to send" className="inline-flex gap-1 rounded-full border border-white/10 bg-black/20 p-1">
            {(
              [
                ['note', StickyNote, 'Note'],
                ['meme', ImageIcon, 'Meme'],
              ] as [Mode, typeof StickyNote, string][]
            ).map(([key, Icon, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={`flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${mode === key ? 'text-white' : 'text-brk-text-smoke hover:text-brk-text-cream'}`}
                style={mode === key ? { background: PINK } : undefined}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          {mode === 'note' ? (
            <div className="mt-3">
              <div className="relative rounded-2xl border-[3px]" style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `4px 4px 0 0 ${blocked ? PINK : pop}` }}>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, NOTE_MAX))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) (e.preventDefault(), sendNote());
                  }}
                  rows={2}
                  placeholder="A postcard, not a chat. Make it count."
                  aria-label={`Note to ${f.handle}`}
                  aria-invalid={blocked || undefined}
                  className="block w-full resize-none bg-transparent px-3.5 pb-8 pt-3 font-display text-[15px] font-bold placeholder:font-semibold placeholder:text-black/40 focus:outline-none"
                />
                <span className="absolute bottom-2 left-3.5 text-[11px] font-black tabular-nums opacity-50">
                  {draft.length}/{NOTE_MAX}
                </span>
                <button
                  type="button"
                  onClick={sendNote}
                  disabled={!draft.trim() || blocked}
                  aria-label="Send note"
                  className="brk-neo-btn absolute bottom-2 right-2 flex h-9 items-center gap-1.5 rounded-full border-[3px] px-3.5 text-xs font-black text-white disabled:opacity-40"
                  style={{ borderColor: INK, background: PINK }}
                >
                  <Send size={13} strokeWidth={3} /> Drop it
                </button>
              </div>
              <p className="mt-2 min-h-[1.25rem] text-[12px]" style={{ color: blocked ? PINK : undefined }} aria-live="polite">
                {blocked ? (
                  <b>That looks like a handle, link or number. Brekup keeps everyone anonymous, so this one won’t send.</b>
                ) : (
                  <span className="text-brk-text-smoke">Arrives under your handle. Socials, links and numbers get bounced.</span>
                )}
              </p>
            </div>
          ) : (
            <div className="mt-3">
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {memes.map((m, i) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => drop({ kind: 'meme', text: m.text, media: m.media })}
                      aria-label={`Send meme: ${m.text}`}
                      className="brk-neo brk-neo-press block w-full overflow-hidden rounded-xl border-[3px] text-left"
                      style={{ borderColor: INK, background: CREAM, color: INK, ['--pop' as string]: POP[i % POP.length] } as React.CSSProperties}
                    >
                      <span className="relative block aspect-[4/3]">
                        <img src={m.media} alt="" className="h-full w-full object-cover" />
                        <Watermark />
                      </span>
                      <span className="block truncate px-2 py-1.5 text-[11px] font-bold">{m.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[12px] text-brk-text-smoke">Straight from your Vault. Tap one to fire it off.</p>
            </div>
          )}
        </div>

        {/* Private jot */}
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brk-text-smoke">
              <PenLine size={12} /> Memory jot · only you see this
            </span>
            {!editingMemo && (
              <button type="button" onClick={() => setEditingMemo(true)} className="text-xs font-bold text-brk-text-smoke hover:text-brk-text-cream">
                {f.memo ? 'Edit' : 'Add'}
              </button>
            )}
          </div>
          {editingMemo ? (
            <input
              autoFocus
              defaultValue={f.memo}
              maxLength={NOTE_MAX}
              placeholder="So future you remembers who this is"
              aria-label="Memory jot"
              onBlur={(e) => {
                // TODO(backend): PATCH /rolodex/:id { memo }. Private, never shown to them.
                const memo = e.target.value.trim();
                onUpdate(f.id, (p) => ({ ...p, memo }));
                setEditingMemo(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
                if (e.key === 'Escape') (e.stopPropagation(), e.preventDefault(), setEditingMemo(false));
              }}
              className="mt-2 w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-sm focus:border-white/35 focus:outline-none"
            />
          ) : (
            <p className="mt-1.5 text-sm">{f.memo || <span className="text-brk-text-smoke">Nothing yet. Cat names, hot takes, the song they hummed.</span>}</p>
          )}
        </div>

        {/* Exits */}
        {danger === null && (
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-brk-text-smoke">
            <button type="button" onClick={() => setDanger('remove')} className="flex items-center gap-1.5 hover:text-brk-text-cream">
              <UserMinus size={14} /> Let them go
            </button>
            <button type="button" onClick={() => setDanger('report')} className="flex items-center gap-1.5 hover:text-brk-text-cream">
              <Flag size={14} /> Report
            </button>
          </div>
        )}

        {danger === 'remove' && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4">
            <p className="font-display text-base font-extrabold">Quietly fade out?</p>
            <p className="mt-1 text-[13px] text-brk-text-smoke">
              {f.handle} leaves your Rolodex and you leave theirs. They won’t get a notification, just fewer memes. No certificate for this one.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => onRemove(f.id)} icon={<UserMinus size={18} />} arrow={false}>
                Let them go
              </Button>
              <Button variant="secondary" onClick={() => setDanger(null)} arrow={false}>
                Keep them
              </Button>
            </div>
          </div>
        )}

        {danger === 'report' && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4">
            <p className="font-display text-base font-extrabold">Something off?</p>
            <p className="mt-1 text-[13px] text-brk-text-smoke">
              We’ll send the last notes and memes to moderation and take them out of your Rolodex. Two reports and they’re out of Brekup for good.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {/* TODO(backend): POST /reports { rolodexId }. Feeds the ban and inviter-trust rules (PRD 5.2). */}
              <Button onClick={() => setDanger('reported')} icon={<Flag size={18} />} arrow={false}>
                Send report
              </Button>
              <Button variant="secondary" onClick={() => setDanger(null)} arrow={false}>
                Never mind
              </Button>
            </div>
          </div>
        )}

        {danger === 'reported' && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-4">
            <p className="font-display text-base font-extrabold">Thanks. We’ve got it from here.</p>
            <p className="mt-1 text-[13px] text-brk-text-smoke">Moderation will take a look. They’re out of your Rolodex now.</p>
            <div className="mt-4">
              <Button onClick={() => onRemove(f.id)} arrow={false} className="sm:!w-auto">
                Done
              </Button>
            </div>
          </div>
        )}

        <p className="mt-5 flex items-center gap-1.5 text-[11px] text-white/45">
          <Lock size={12} /> Watermarked with your ID · {VIEWER_ID}
        </p>
      </div>
    </Popup>
  );
};
