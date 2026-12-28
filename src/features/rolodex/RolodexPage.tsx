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
import { MemeCard } from '../call/memes/MemeCard';
import type { Meme } from '../call/memes/types';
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
import { Watermark } from '../../components/common/Watermark';
import { http, messageOf } from '../../services/api';
import { listen } from '../../services/realtime';
import { useSession } from '../../services/session';
import { fetchVault, type VaultItem } from '../vault/vaultStore';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

/** Notes are short on purpose: a postcard, not a chat. TODO(product): confirm the limit. */
const NOTE_MAX = 140;
/** No contact for this long and a card counts as "gone quiet". */
const QUIET_AFTER = 14;

const MIN = 60_000;
const DAY = 86_400_000;

type Drop = { id: string; from: 'me' | 'them'; kind: 'note' | 'meme'; text: string; media?: string; meme?: Meme; at: number };
type Friend = {
  id: string;
  handle: string;
  /** Their vibe on the call, and the language you matched in. */
  vibe: string;
  language: string;
  /** How long you talked. */
  seconds: number;
  /** The debate you argued on the call, and how you each voted. */
  debate: string;
  verdict: string;
  metAt: number;
  drops: Drop[];
  unread: number;
  /** Private memory jot. Only you see it. */
  memo: string;
};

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
 * Catches handles, links, emails and phone numbers. Brekup.com never lets contact details change hands (D6).
 * The server runs the check that counts; this is only a friendly early warning.
 */
const leaksContact = (s: string) =>
  /@\w{2,}|https?:\/\/|www\.|\.(com|in|io|me|net|org)\b|(\d[\s-]?){7,}|\b(insta|ig|snap|whatsapp|telegram|discord)\b/i.test(s);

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
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const sorted = useMemo(() => [...friends].sort((a, b) => a.handle.localeCompare(b.handle)), [friends]);
  // Desktop starts on the first person; phones start on the list (`threadOpen` false).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);

  const unreadTotal = friends.reduce((s, f) => s + f.unread, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter(
      (f) =>
        (filter === 'all' || (filter === 'unread' ? f.unread > 0 : isQuiet(f))) &&
        (!q || [f.handle, f.debate, f.vibe, f.language, f.memo].some((s) => s.toLowerCase().includes(q)))
    );
  }, [sorted, filter, query]);

  const selected = friends.find((f) => f.id === selectedId) ?? null;

  const viewing = useRef<string | null>(null); // thread the member opened, so new mail in it counts as read
  const markRead = (id: string) => http.post(`/rolodex/${id}/read`).catch(() => {});
  const load = () =>
    http
      .get<Friend[]>('/me/rolodex')
      .then((list) => {
        const openNow = list.find((f) => f.id === viewing.current);
        if (openNow?.unread) markRead(openNow.id);
        setFriends(list.map((f) => (f === openNow ? { ...f, unread: 0 } : f)));
        setSelectedId((id) => (list.some((f) => f.id === id) ? id : [...list].sort((a, b) => a.handle.localeCompare(b.handle))[0]?.id ?? null));
        setError(null);
      })
      .catch((e) => setError(messageOf(e)))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    return listen('rolodex:changed', load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const select = (id: string) => {
    viewing.current = id;
    setSelectedId(id);
    setThreadOpen(true);
    markRead(id);
    setFriends((all) => all.map((f) => (f.id === id ? { ...f, unread: 0 } : f)));
  };
  const update = (id: string, change: (f: Friend) => Friend) => setFriends((all) => all.map((f) => (f.id === id ? change(f) : f)));
  // Quiet removal: the other person is not told. After a report the backend has already removed them.
  const remove = async (id: string, already = false) => {
    if (!already) {
      try {
        await http.del(`/rolodex/${id}`);
      } catch (e) {
        return setError(messageOf(e));
      }
    }
    viewing.current = null;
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
            <h1 className="mt-5 lux-title">
              The Rolodex. <Accent>Ghost-free friends.</Accent>
            </h1>
          </div>
          <div className="hidden sm:block">
            <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={16} strokeWidth={1.5} />} arrow={false} className="!h-11 !w-auto">
              Meet someone new
            </Button>
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-lux-garnet-light">{error}</p>}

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
                    {loading ? 'Flipping through the cards…' : friends.length === 0 ? 'A blank slate.' : filter === 'unread' && !query ? 'Inbox zero.' : 'Nobody fits that.'}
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
  onRemove: (id: string, already?: boolean) => void;
}> = ({ friend: f, onBack, onUpdate, onRemove }) => {
  const [draft, setDraft] = useState('');
  const [tray, setTray] = useState(false); // meme picker open
  const [danger, setDanger] = useState<Danger>(null);
  const [editingMemo, setEditingMemo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [memes, setMemes] = useState<VaultItem[]>([]);
  const { me } = useSession();
  const bodyRef = useRef<HTMLDivElement>(null);
  const blocked = leaksContact(draft);

  // Newest drop in view.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [f.drops.length, danger]);

  // Memes you can send: the ones in your Vault.
  useEffect(() => {
    if (tray) fetchVault().then((v) => setMemes(v.filter((m) => m.media || m.meme).slice(0, 8))).catch((e) => setError(messageOf(e)));
  }, [tray]);

  /** The backend checks notes before they are delivered (PRD 5.3). */
  const drop = async (d: { kind: 'note'; text: string } | { kind: 'meme'; vaultId: string }) => {
    setError(null);
    try {
      const sent = await http.post<Drop>(`/rolodex/${f.id}/drops`, d);
      onUpdate(f.id, (p) => ({ ...p, drops: [...p.drops, sent] }));
      return true;
    } catch (e) {
      setError(messageOf(e));
      return false;
    }
  };

  const sendNote = async () => {
    const text = draft.trim();
    if (!text || blocked) return;
    setDraft('');
    if (!(await drop({ kind: 'note', text }))) setDraft(text); // give it back so nothing is lost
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
            {f.vibe} · {f.language} · met {ago(f.metAt)}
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
              const memo = e.target.value.trim();
              setEditingMemo(false);
              if (memo === f.memo) return;
              http
                .patch(`/rolodex/${f.id}`, { memo })
                .then(() => onUpdate(f.id, (p) => ({ ...p, memo })))
                .catch((err) => setError(messageOf(err)));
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
            <span className="font-lux-display text-[1.7rem] italic leading-none text-lux-champagne">{f.seconds}s</span>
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
                  {d.meme && (
                    <div className="relative mb-2.5 w-[min(15rem,56vw)]">
                      <MemeCard meme={d.meme} />
                      <Watermark />
                    </div>
                  )}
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
                We’ll send the last notes and memes to moderation and take them out of your Rolodex. Two reports and they’re out of Brekup.com for good.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() =>
                    http
                      .post('/reports', { rolodexId: f.id })
                      .then(() => setDanger('reported'))
                      .catch((e) => setError(messageOf(e)))
                  } icon={<Flag size={15} strokeWidth={1.5} />} arrow={false} className="!h-10 !w-auto">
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
              <Button onClick={() => onRemove(f.id, true)} arrow={false} className="!h-10 !w-auto">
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
                        drop({ kind: 'meme', vaultId: m.id });
                        setTray(false);
                      }}
                      aria-label={`Send meme: ${m.text}`}
                      title={m.text}
                      className="group relative block aspect-square w-full overflow-hidden border border-lux-line-soft transition-colors duration-300 hover:border-lux-champagne"
                    >
                      {m.meme ? <MemeCard meme={m.meme} still /> : <img src={m.media} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" style={{ filter: 'saturate(0.75)' }} />}
                      <Watermark />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 font-lux-label text-[11px] text-lux-taupe">{memes.length ? 'From your Vault · tap one to send it' : 'No memes in your Vault yet. Steal one on a call.'}</p>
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
            {error ? (
              <span className="text-lux-garnet-light">{error}</span>
            ) : blocked ? (
              <span className="text-lux-garnet-light">That looks like a handle, link or number. Brekup.com keeps everyone anonymous, so this one won’t send.</span>
            ) : (
              <span className="text-lux-taupe">
                Arrives under your handle. Watermarked with your ID · {me?.viewerId}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};
