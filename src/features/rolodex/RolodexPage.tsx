/**
 * Platonic Rolodex: the people you both tapped Keep in Touch with. Built from the PRD:
 *  - A mutual Keep in Touch adds you to each other's Rolodex (4.6, KIT-1).
 *  - No chat. You can only drop anonymous notes or send memes: Ghost-Free Friending (4.6, ROL-1, D6).
 *  - No social handles are ever exchanged (D6), and notes pass the safety filter first (5.3).
 *  - A protected screen: no screenshots in the native apps, a watermark with your anonymous ID on web (5.5).
 *  - Only anonymous handles are ever shown (6.3).
 *
 * Messenger layout: your people on the left (search, filters, grouped by letter), the selected
 * person's thread on the right (how it started, the notes and memes, a memory jot, the composer).
 * On phones the list shows first; picking someone opens their thread with a back button.
 * Luxury theme, same family as Profile and the Vault.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownAZ,
  ArrowLeft,
  Flag,
  Image as ImageIcon,
  Lock,
  PenLine,
  Search,
  Send,
  Sparkles,
  UserMinus,
  X,
} from 'lucide-react';
import type { AppPage } from '../shell/TopNav';
import { FluidGlow } from '../call/FluidGlow';
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';
import { readVault } from '../vault/vaultStore';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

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

/**
 * Catches handles, links, emails and phone numbers. Brekup never lets contact details change hands (D6).
 * TODO(backend): the server runs the real check plus the safety API (5.3); this is only a friendly early warning.
 */
const leaksContact = (s: string) =>
  /@\w{2,}|https?:\/\/|www\.|\.(com|in|io|me|net|org)\b|(\d[\s-]?){7,}|\b(insta|ig|snap|whatsapp|telegram|discord)\b/i.test(s);

/** Tiled, faint "your ID" watermark over protected media (PRD 5.5, web deterrent). */
const watermark = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='90'><text x='0' y='55' transform='rotate(-18 90 45)' font-family='monospace' font-size='11' font-weight='700' fill='white' fill-opacity='0.22'>${VIEWER_ID}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const Watermark: React.FC = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: watermark }} />
);

/** Initials in a thin champagne ring. */
const Avatar: React.FC<{ friend: Friend; size?: number }> = ({ friend, size = 44 }) => (
  <span
    className="grid shrink-0 place-items-center rounded-full border border-lux-champagne bg-lux-oxblood font-lux-display italic text-lux-champagne"
    style={{ width: size, height: size, fontSize: size * 0.38 }}
    aria-hidden="true"
  >
    {initials(friend.handle)}
  </span>
);

/** Small spaced-capital tag. */
const Tag: React.FC<{ tone: 'garnet' | 'quiet'; children: React.ReactNode }> = ({ tone, children }) => (
  <span
    className={`inline-flex shrink-0 items-center gap-1 px-1.5 py-0.5 font-lux-label text-[11px] ${
      tone === 'garnet' ? 'bg-lux-garnet text-lux-ivory' : 'border border-lux-line text-lux-taupe'
    }`}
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

/** Short time for the list: "4h", "2d", "now". */
const short = (t: number) => ago(t).replace(' ago', '').replace('just now', 'now').replace('yesterday', '1d');

export interface RolodexPageProps {
  onNavigate?: (page: AppPage) => void;
}

export const RolodexPage: React.FC<RolodexPageProps> = ({ onNavigate }) => {
  const [friends, setFriends] = useState<Friend[]>(DEMO);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const sorted = useMemo(() => [...friends].sort((a, b) => a.handle.localeCompare(b.handle)), [friends]);
  // Desktop starts on the first person; phones start on the list (`threadOpen` false).
  const [selectedId, setSelectedId] = useState<string | null>(() => sorted[0]?.id ?? null);
  const [threadOpen, setThreadOpen] = useState(false);

  const unreadTotal = friends.reduce((s, f) => s + f.unread, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (f) =>
        (filter === 'all' || (filter === 'unread' ? f.unread > 0 : isQuiet(f))) &&
        (!q || [f.handle, f.debate, f.vibe, f.mood, f.memo].some((s) => s.toLowerCase().includes(q)))
    );
  }, [sorted, filter, query]);

  const selected = friends.find((f) => f.id === selectedId) ?? null;

  const select = (id: string) => {
    setSelectedId(id);
    setThreadOpen(true);
    // TODO(backend): POST /rolodex/:id/read
    setFriends((all) => all.map((f) => (f.id === id ? { ...f, unread: 0 } : f)));
  };
  const update = (id: string, change: (f: Friend) => Friend) => setFriends((all) => all.map((f) => (f.id === id ? change(f) : f)));
  // TODO(backend): DELETE /rolodex/:id. Quiet removal: the other person is not told.
  const remove = (id: string) => {
    const rest = sorted.filter((f) => f.id !== id);
    setFriends((all) => all.filter((f) => f.id !== id));
    setSelectedId(rest[0]?.id ?? null);
    setThreadOpen(false);
  };

  const filters: [Filter, string, number | null][] = [
    ['all', 'Everyone', friends.length],
    ['unread', 'New mail', unreadTotal],
    ['quiet', 'Quiet', null],
  ];

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @keyframes luxRolIn { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        @keyframes luxDropIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        .lux-drop { animation: luxDropIn 450ms ${EASE} both }
        .lux-thread-in { animation: luxRolIn 500ms ${EASE} both }
        @media (prefers-reduced-motion: reduce) { .lux-rolodex * { animation: none !important; transition: none !important } }
      `}</style>

      <FluidGlow color="var(--lux-garnet)" lux />

      <div className="lux-rolodex relative flex flex-col gap-6">
        {/* ── Title row ─────────────────────────────────────────── */}
        <div className="flex flex-wrap items-end justify-between gap-4" style={{ animation: `luxRolIn 700ms ${EASE} both` }}>
          <div>
            <Eyebrow>
              <Lock size={12} strokeWidth={1.5} /> Protected screen · no screenshots
            </Eyebrow>
            <h1 className="mt-4 font-lux-display text-[2.2rem] uppercase leading-[0.95] tracking-[-0.04em] sm:text-[2.8rem]">
              The Rolodex. <Accent>Ghost-free friends.</Accent>
            </h1>
          </div>
          <div className="hidden sm:block">
            <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={16} strokeWidth={1.5} />} arrow={false} className="!h-11 !w-auto">
              Meet someone new
            </Button>
          </div>
        </div>

        {/* ── Messenger ─────────────────────────────────────────── */}
        <div
          className="grid h-[calc(100dvh-19rem)] min-h-[480px] overflow-hidden border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_82%,transparent)] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md lg:grid-cols-[340px_minmax(0,1fr)]"
          style={{ animation: `luxRolIn 800ms ${EASE} 100ms both` }}
        >
          {/* People */}
          <aside className={`${threadOpen ? 'hidden' : 'flex'} min-h-0 flex-col border-lux-line-soft lg:flex lg:border-r`} aria-label="Your Rolodex">
            <div className="shrink-0 px-5 pt-4">
              <label className="flex h-11 items-center gap-3 border-b border-lux-line text-[14px] focus-within:border-lux-champagne">
                <Search size={15} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search people, debates, jots"
                  aria-label="Search your Rolodex"
                  className="min-w-0 flex-1 bg-transparent text-lux-ivory caret-lux-champagne placeholder:text-lux-taupe placeholder:opacity-70 focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="text-lux-taupe hover:text-lux-champagne">
                    <X size={14} strokeWidth={1.5} />
                  </button>
                )}
              </label>
              <div role="group" aria-label="Filter" className="mt-2 grid grid-cols-3">
                {filters.map(([key, label, n]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className={`relative flex h-10 items-center justify-center gap-1.5 font-lux-label text-[11px] transition-colors duration-300 ${
                      filter === key ? 'text-lux-champagne' : 'text-lux-taupe hover:text-lux-ivory'
                    }`}
                  >
                    {label}
                    {n !== null && n > 0 && <span className="font-lux-display text-[13px] normal-case italic tracking-normal">{n}</span>}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 bottom-0 h-px bg-lux-champagne transition-transform duration-500 ${filter === key ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <ul className="min-h-0 flex-1 overflow-y-auto border-t border-lux-line-soft py-2 [scrollbar-width:thin] [scrollbar-color:var(--lux-line)_transparent]">
              {shown.length === 0 && (
                <li className="flex flex-col items-center px-6 py-12 text-center">
                  <span className="relative grid h-14 w-14 place-items-center">
                    <span className="absolute h-10 w-10 rotate-45 border border-lux-champagne" />
                    <ArrowDownAZ size={18} strokeWidth={1.25} className="relative text-lux-champagne" />
                  </span>
                  <p className="mt-5 font-lux-display text-[1.25rem] italic text-lux-ivory">
                    {friends.length === 0 ? 'A blank slate.' : filter === 'unread' && !query ? 'Inbox zero.' : 'Nobody fits that.'}
                  </p>
                  <p className="mt-1.5 text-[12px] text-lux-taupe">
                    {friends.length === 0
                      ? 'When a call ends and you both tap Keep in touch, they land here.'
                      : filter === 'unread' && !query
                        ? 'No unread notes or memes. Maybe send one first?'
                        : 'Try another search or filter.'}
                  </p>
                </li>
              )}
              {shown.map((f, i) => {
                const letter = letterOf(f.handle);
                const newLetter = i === 0 || letterOf(shown[i - 1].handle) !== letter;
                const active = f.id === selectedId;
                return (
                  <React.Fragment key={f.id}>
                    {newLetter && (
                      <li aria-hidden="true" className="flex items-center gap-3 px-5 pb-1.5 pt-3">
                        <span className="font-lux-display text-[14px] italic text-lux-champagne">{letter}</span>
                        <span className="h-px flex-1 bg-lux-line-soft" />
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        onClick={() => select(f.id)}
                        aria-current={active ? 'true' : undefined}
                        aria-label={`${f.handle}${f.unread ? `, ${f.unread} unread` : ''}`}
                        className={`relative flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne ${
                          active ? 'bg-lux-oxblood' : 'hover:bg-lux-surface'
                        }`}
                      >
                        {active && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-lux-champagne" />}
                        <Avatar friend={f} size={46} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className={`min-w-0 flex-1 truncate font-lux-display text-[17px] italic leading-tight text-lux-ivory`}>
                              {f.handle}
                            </span>
                            <span className="shrink-0 font-lux-label text-[11px] text-lux-taupe">{short(lastAt(f))}</span>
                          </span>
                          <span className="mt-1 flex items-center gap-2">
                            <span className={`min-w-0 flex-1 truncate text-[12.5px] ${f.unread ? 'text-lux-ivory' : 'text-lux-taupe'}`}>{lastLine(f)}</span>
                            {f.unread > 0 ? (
                              <span className="grid h-[18px] min-w-[18px] shrink-0 place-items-center bg-lux-garnet px-1 font-lux-label text-[11px] tracking-normal text-lux-ivory">
                                {f.unread}
                              </span>
                            ) : isQuiet(f) ? (
                              <Tag tone="quiet">Quiet</Tag>
                            ) : null}
                          </span>
                        </span>
                      </button>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>

            <p className="flex shrink-0 items-center gap-1.5 border-t border-lux-line-soft px-5 py-3 font-lux-label text-[11px] text-lux-taupe">
              <Lock size={11} strokeWidth={1.5} className="text-lux-champagne" /> Handles only · notes pass a safety check
            </p>
          </aside>

          {/* Thread */}
          <section className={`${threadOpen ? 'flex' : 'hidden'} min-h-0 flex-col lg:flex`} aria-label={selected ? `Thread with ${selected.handle}` : 'Thread'}>
            {selected ? (
              <Thread key={selected.id} friend={selected} onBack={() => setThreadOpen(false)} onUpdate={update} onRemove={remove} />
            ) : (
              <div className="grid flex-1 place-items-center px-6 text-center">
                <div>
                  <p className="font-lux-display text-[1.5rem] italic text-lux-ivory">Pick someone on the left.</p>
                  <p className="mt-2 text-[13px] text-lux-taupe">Their notes, memes and how it started show up here.</p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────────── The thread ───────────────────────────── */

type Danger = null | 'remove' | 'report' | 'reported';

/** One person: how you met, the notes and memes, your private jot, the composer, and the exits. */
const Thread: React.FC<{
  friend: Friend;
  onBack: () => void;
  onUpdate: (id: string, change: (f: Friend) => Friend) => void;
  onRemove: (id: string) => void;
}> = ({ friend: f, onBack, onUpdate, onRemove }) => {
  const [draft, setDraft] = useState('');
  const [tray, setTray] = useState(false); // meme picker open
  const [danger, setDanger] = useState<Danger>(null);
  const [editingMemo, setEditingMemo] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const blocked = leaksContact(draft);

  // Newest drop in view.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [f.drops.length, danger]);

  // Memes you can send: your Vault, or a starter pack if it's empty.
  const memes = useMemo(() => {
    const vault = readVault<{ id: string; text?: string; media?: string }>()
      .filter((v) => v.media)
      .map((v) => ({ id: v.id, text: String(v.text ?? 'A meme'), media: v.media as string }));
    return vault.length ? vault.slice(0, 8) : FALLBACK_MEMES;
  }, []);

  // TODO(backend): POST /rolodex/:id/drops. Runs the safety API first (PRD 5.3).
  const drop = (d: Omit<Drop, 'id' | 'at' | 'from'>) =>
    onUpdate(f.id, (p) => ({ ...p, drops: [...p.drops, { ...d, id: `x${Date.now()}`, from: 'me', at: Date.now() }] }));

  const sendNote = () => {
    const text = draft.trim();
    if (!text || blocked) return;
    drop({ kind: 'note', text });
    setDraft('');
  };

  const iconBtn =
    'grid h-9 w-9 shrink-0 place-items-center border transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne';

  return (
    <div className="lux-thread-in flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3.5 border-b border-lux-line-soft px-4 py-3.5 sm:px-6">
        <button type="button" onClick={onBack} aria-label="Back to your Rolodex" className={`${iconBtn} border-lux-line-soft text-lux-taupe hover:text-lux-champagne lg:hidden`}>
          <ArrowLeft size={16} strokeWidth={1.5} />
        </button>
        <Avatar friend={f} size={44} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-lux-display text-[1.35rem] italic leading-tight text-lux-ivory">{f.handle}</h2>
          <p className="mt-0.5 truncate font-lux-label text-[11px] text-lux-taupe">
            {f.vibe} · {f.mood} · since {ago(f.metAt)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDanger((d) => (d === 'remove' ? null : 'remove'))}
          aria-label="Let them go"
          title="Let them go"
          aria-pressed={danger === 'remove'}
          className={`${iconBtn} ${danger === 'remove' ? 'border-lux-champagne text-lux-champagne' : 'border-lux-line-soft text-lux-taupe hover:border-lux-champagne hover:text-lux-champagne'}`}
        >
          <UserMinus size={15} strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => setDanger((d) => (d === 'report' ? null : 'report'))}
          aria-label="Report"
          title="Report"
          aria-pressed={danger === 'report'}
          className={`${iconBtn} ${danger === 'report' ? 'border-lux-garnet-light text-lux-garnet-light' : 'border-lux-line-soft text-lux-taupe hover:border-lux-garnet-light hover:text-lux-garnet-light'}`}
        >
          <Flag size={15} strokeWidth={1.5} />
        </button>
      </header>

      {/* Memory jot: one slim line under the header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-oxblood)_45%,transparent)] px-4 py-2.5 sm:px-6">
        <PenLine size={13} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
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
              if (e.key === 'Escape') (e.preventDefault(), setEditingMemo(false));
            }}
            className="min-w-0 flex-1 border-0 border-b border-lux-line bg-transparent px-0 py-0.5 text-[13px] text-lux-ivory caret-lux-champagne focus:border-lux-champagne focus:outline-none"
          />
        ) : (
          <p className="min-w-0 flex-1 truncate text-[13px]">
            {f.memo ? (
              <span className="font-lux-display italic text-lux-ivory">{f.memo}</span>
            ) : (
              <span className="text-lux-taupe">A private jot, only you see it.</span>
            )}
          </p>
        )}
        {!editingMemo && (
          <button type="button" onClick={() => setEditingMemo(true)} className="shrink-0 font-lux-label text-[11px] text-lux-champagne hover:text-lux-champagne-soft">
            {f.memo ? 'Edit jot' : 'Add jot'}
          </button>
        )}
      </div>

      {/* Body: how it started, then the drops */}
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 [scrollbar-width:thin] [scrollbar-color:var(--lux-line)_transparent] sm:px-8">
        <div className="mx-auto flex max-w-md border border-lux-champagne bg-lux-oxblood">
          <div className="min-w-0 flex-1 p-4">
            <div className="font-lux-label text-[11px] text-lux-champagne">How it started</div>
            <p className="mt-1.5 font-lux-display text-[1.05rem] leading-snug text-lux-ivory">{f.debate}</p>
            <p className="mt-1.5 font-lux-label text-[11px] text-lux-taupe">{f.verdict}</p>
          </div>
          <div className="flex w-24 shrink-0 flex-col items-center justify-center border-l border-dashed border-lux-champagne px-2 text-center">
            <span className="font-lux-display text-[1.7rem] italic leading-none text-lux-champagne">180s</span>
            <span className="mt-1 font-lux-label text-[11px] leading-tight text-lux-taupe">then both said keep</span>
          </div>
        </div>
        <p className="mt-3 text-center font-lux-label text-[11px] text-lux-taupe">Met {ago(f.metAt)} · notes and memes only</p>

        <ol className="mt-6 flex flex-col gap-4">
          {f.drops.length === 0 && <li className="py-8 text-center text-sm italic text-lux-taupe">Empty. Break the silence with a note or your best meme.</li>}
          {f.drops.map((d, i) => {
            const mine = d.from === 'me';
            return (
              <li key={d.id} className={`lux-drop flex flex-col ${mine ? 'items-end' : 'items-start'}`} style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}>
                <div className={`max-w-[78%] border p-3 ${mine ? 'border-lux-line bg-lux-oxblood' : 'border-lux-line-soft bg-lux-surface'}`}>
                  {d.kind === 'meme' && d.media && (
                    <div className="relative mb-2.5 overflow-hidden">
                      <img src={d.media} alt="" className="max-h-52 w-full object-cover" style={{ filter: 'saturate(0.75) contrast(1.05)' }} />
                      <Watermark />
                    </div>
                  )}
                  <p className={`leading-snug ${d.kind === 'note' ? 'font-lux-display text-[16px] text-lux-ivory' : 'text-[12px] italic text-lux-taupe'}`}>{d.text}</p>
                </div>
                <span className="mt-1.5 px-1 font-lux-label text-[11px] text-lux-taupe">
                  {mine ? 'You' : 'Them'} · {ago(d.at)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Confirmations for the header actions */}
      {danger && (
        <div className={`shrink-0 border-t px-4 py-4 sm:px-6 ${danger === 'reported' ? 'border-lux-champagne' : 'border-lux-garnet-light'} bg-lux-oxblood`}>
          {danger === 'remove' && (
            <>
              <p className="font-lux-display text-[1.15rem] italic text-lux-ivory">Quietly fade out?</p>
              <p className="mt-1 text-[12px] leading-relaxed text-lux-taupe">
                {f.handle} leaves your Rolodex and you leave theirs. They won’t get a notification, just fewer memes.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => onRemove(f.id)} icon={<UserMinus size={15} strokeWidth={1.5} />} arrow={false} className="!h-10 !w-auto">
                  Let them go
                </Button>
                <Button variant="secondary" onClick={() => setDanger(null)} arrow={false} className="!h-10 !w-auto">
                  Keep them
                </Button>
              </div>
            </>
          )}
          {danger === 'report' && (
            <>
              <p className="font-lux-display text-[1.15rem] italic text-lux-ivory">Something off?</p>
              <p className="mt-1 text-[12px] leading-relaxed text-lux-taupe">
                We’ll send the last notes and memes to moderation and take them out of your Rolodex. Two reports and they’re out of Brekup for good.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {/* TODO(backend): POST /reports { rolodexId }. Feeds the ban and inviter-trust rules (PRD 5.2). */}
                <Button onClick={() => setDanger('reported')} icon={<Flag size={15} strokeWidth={1.5} />} arrow={false} className="!h-10 !w-auto">
                  Send report
                </Button>
                <Button variant="secondary" onClick={() => setDanger(null)} arrow={false} className="!h-10 !w-auto">
                  Never mind
                </Button>
              </div>
            </>
          )}
          {danger === 'reported' && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="min-w-0 flex-1 text-[13px] text-lux-taupe">
                <span className="font-lux-display text-[1.05rem] italic text-lux-ivory">Thanks, we’ve got it from here.</span> Moderation will take a look.
              </p>
              <Button onClick={() => onRemove(f.id)} arrow={false} className="!h-10 !w-auto">
                Done
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      {danger === null && (
        <div className="shrink-0 border-t border-lux-line-soft px-4 pb-4 pt-3 sm:px-6">
          {tray && (
            <div className="mb-3">
              <ul className="grid grid-cols-4 gap-2">
                {memes.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => {
                        drop({ kind: 'meme', text: m.text, media: m.media });
                        setTray(false);
                      }}
                      aria-label={`Send meme: ${m.text}`}
                      title={m.text}
                      className="group relative block aspect-[4/3] w-full overflow-hidden border border-lux-line-soft transition-colors duration-300 hover:border-lux-champagne"
                    >
                      <img src={m.media} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" style={{ filter: 'saturate(0.75)' }} />
                      <Watermark />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 font-lux-label text-[11px] text-lux-taupe">From your Vault · tap one to send it</p>
            </div>
          )}
          <div className="flex items-end gap-3">
            <button
              type="button"
              onClick={() => setTray((t) => !t)}
              aria-label={tray ? 'Close memes' : 'Send a meme'}
              aria-pressed={tray}
              className={`${iconBtn} h-10 w-10 ${tray ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line text-lux-champagne hover:border-lux-champagne'}`}
            >
              <ImageIcon size={16} strokeWidth={1.5} />
            </button>
            <div className={`relative min-w-0 flex-1 border-b transition-colors ${blocked ? 'border-lux-garnet-light' : 'border-lux-line focus-within:border-lux-champagne'}`}>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, NOTE_MAX))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) (e.preventDefault(), sendNote());
                }}
                rows={1}
                placeholder="A postcard, not a chat. Make it count."
                aria-label={`Note to ${f.handle}`}
                aria-invalid={blocked || undefined}
                className="block max-h-28 min-h-[40px] w-full resize-none bg-transparent py-2 pr-14 font-lux-display text-[16px] text-lux-ivory caret-lux-champagne placeholder:font-lux-body placeholder:text-[14px] placeholder:text-lux-taupe placeholder:opacity-70 focus:outline-none"
              />
              <span className="absolute bottom-2.5 right-0 font-lux-label text-[11px] tabular-nums text-lux-taupe">
                {draft.length}/{NOTE_MAX}
              </span>
            </div>
            <button
              type="button"
              onClick={sendNote}
              disabled={!draft.trim() || blocked}
              aria-label="Send note"
              className="flex h-10 shrink-0 items-center gap-1.5 bg-lux-garnet px-4 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover disabled:cursor-not-allowed disabled:bg-transparent disabled:text-lux-taupe disabled:ring-1 disabled:ring-inset disabled:ring-lux-line-soft"
            >
              <Send size={13} strokeWidth={1.5} /> <span className="hidden sm:inline">Drop it</span>
            </button>
          </div>
          <p className="mt-2 min-h-[1rem] text-[11px]" aria-live="polite">
            {blocked ? (
              <span className="text-lux-garnet-light">That looks like a handle, link or number. Brekup keeps everyone anonymous, so this one won’t send.</span>
            ) : (
              <span className="text-lux-taupe">
                Arrives under your handle. Watermarked with your ID · {VIEWER_ID}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};
