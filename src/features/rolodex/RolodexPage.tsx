/**
 * Platonic Rolodex: the people you both tapped Keep in Touch with. Built from the PRD:
 *  - A mutual Keep in Touch adds you to each other's Rolodex (4.6, KIT-1).
 *  - No chat. You can only drop anonymous notes or send memes: Ghost-Free Friending (4.6, ROL-1, D6).
 *  - No social handles are ever exchanged (D6), and notes pass the safety filter first (5.3).
 *  - A protected screen: no screenshots in the native apps, a watermark with your anonymous ID on web (5.5).
 *  - Only anonymous handles are ever shown (6.3).
 *
 * Works like a texting app: an inbox with the newest first, and a conversation with bubbles, day labels
 * and the message bar at the bottom.
 *  - Phones and tablets: the inbox, then the conversation over the whole screen.
 *  - Computers: the full window, inbox beside the conversation. From 1280px a third column holds how you
 *    met, your jot, the memes you swapped and the exits; below that they sit in the three-dot menu.
 * Luxury theme, same family as Profile and the Vault.
 */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MemeCard } from '../call/memes/MemeCard';
import type { Meme } from '../call/memes/types';
import {
  ArrowDownAZ,
  ArrowLeft,
  Flag,
  Image as ImageIcon,
  Lock,
  MoreVertical,
  PenLine,
  Search,
  Send,
  Plus,
  UserMinus,
  X,
} from 'lucide-react';
import type { AppPage } from '../shell/TopNav';
import { Button } from '../onboarding/components/lux';
import { useMedia } from '../../components/common/useMedia';
import { Watermark } from '../../components/common/Watermark';
import { showError } from '../../components/common/ErrorToast';
import { http, messageOf } from '../../services/api';
import { listen } from '../../services/realtime';
import { useSession } from '../../services/session';
import { fetchVault, type VaultItem } from '../vault/vaultStore';
import { demoFriends, demoHttp, demoMemes, isDemo } from './demo';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

/** Notes are short on purpose: a postcard, not a chat. TODO(product): confirm the limit. */
const NOTE_MAX = 140;
/** No contact for this long and a card counts as "gone quiet". */
const QUIET_AFTER = 14;

const MIN = 60_000;
const DAY = 86_400_000;

export type Drop = { id: string; from: 'me' | 'them'; kind: 'note' | 'meme'; text: string; media?: string; meme?: Meme; at: number };
export type Friend = {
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

/** Short time for the list: "4h", "2d", "now". */
const short = (t: number) => ago(t).replace(' ago', '').replace('just now', 'now').replace('yesterday', '1d');

/** "Today", "Yesterday" or "12 Dec", above the first message of each day. */
const dayOf = (t: number) => {
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(new Date()) - start(new Date(t))) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', ...(days > 300 ? { year: 'numeric' } : {}) });
};
const clock = (t: number) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/** The server, or its stand-in for the sample conversations (development only). */
const api = (id: string) => (import.meta.env.DEV && isDemo(id) ? demoHttp : http);

/** Computers: inbox beside the conversation. */
const COLUMNS = '(min-width: 1024px)';
/** Room for the third column about the person. */
const DETAILS = '(min-width: 1280px)';
/** Shared by the messages and the message bar, so lines stay readable on very wide screens. */
const READING = 'mx-auto w-full max-w-[760px]';

export interface RolodexPageProps {
  onNavigate?: (page: AppPage) => void;
}

export const RolodexPage: React.FC<RolodexPageProps> = ({ onNavigate }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const sorted = useMemo(() => [...friends].sort((a, b) => lastAt(b) - lastAt(a)), [friends]); // newest first
  // Computers start on the newest conversation; phones and tablets start on the list (`threadOpen` false).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);
  const columns = useMedia(COLUMNS);
  const hideThread = () => {
    viewing.current = null; // back on the list: new mail counts as unread again
    setThreadOpen(false);
  };
  // Phones and tablets: the conversation covers the screen, so the browser's own Back button closes it.
  const closeThread = () => (window.history.state?.thread ? window.history.back() : hideThread());
  useEffect(() => {
    window.addEventListener('popstate', hideThread);
    return () => window.removeEventListener('popstate', hideThread);
  }, []);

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
  const markRead = (id: string) => api(id).post(`/rolodex/${id}/read`).catch(() => {});
  const load = (): Promise<void> =>
    http
      .get<Friend[]>('/me/rolodex')
      .then((list) => {
        // Developing with an empty Rolodex: show sample people, and keep what you did to them.
        if (import.meta.env.DEV && !list.length) {
          const fresh = demoFriends();
          setFriends((all) => (all.length && all.every((f) => isDemo(f.id)) ? all : fresh));
          setSelectedId((id) => id ?? fresh[0].id);
          return;
        }
        const openNow = list.find((f) => f.id === viewing.current);
        if (viewing.current && !openNow) closeThread(); // they left while you were reading
        if (openNow?.unread) markRead(openNow.id);
        setFriends(list.map((f) => (f === openNow ? { ...f, unread: 0 } : f)));
        setSelectedId((id) => (list.some((f) => f.id === id) ? id : [...list].sort((a, b) => lastAt(b) - lastAt(a))[0]?.id ?? null));
      })
      .catch((e) => showError(messageOf(e), { title: 'Couldn’t load your Rolodex', action: { label: 'Try again', run: load } }))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    return listen('rolodex:changed', load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** This conversation is on screen: its mail counts as read. */
  const see = (id: string) => {
    viewing.current = id;
    markRead(id);
    setFriends((all) => all.map((f) => (f.id === id ? { ...f, unread: 0 } : f)));
  };
  const select = (id: string) => {
    if (!columns && !window.history.state?.thread) window.history.pushState({ thread: true }, '');
    setSelectedId(id);
    setThreadOpen(true);
    see(id);
  };
  // Beside the inbox a conversation is always showing, picked or not.
  useEffect(() => {
    if (!columns) {
      if (!threadOpen) viewing.current = null;
    } else if (selectedId && viewing.current !== selectedId) see(selectedId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, selectedId, threadOpen]);
  const footnote = friends.some((f) => isDemo(f.id)) ? 'Sample people, only while testing.' : 'Handles only, no screenshots.';
  const update = (id: string, change: (f: Friend) => Friend) => setFriends((all) => all.map((f) => (f.id === id ? change(f) : f)));
  // Quiet removal: the other person is not told. After a report the backend has already removed them.
  const remove = async (id: string, already = false) => {
    if (!already) {
      try {
        await api(id).del(`/rolodex/${id}`);
      } catch (e) {
        return showError(messageOf(e), { title: 'Not removed' });
      }
    }
    const rest = sorted.filter((f) => f.id !== id);
    setFriends((all) => all.filter((f) => f.id !== id));
    setSelectedId(rest[0]?.id ?? null);
    closeThread();
  };

  const filters: [Filter, string, number | null][] = [
    ['all', 'Everyone', null],
    ['unread', 'New mail', unreadTotal],
    ['quiet', 'Quiet', null],
  ];

  const big = columns && friends.length === 0; // alone on a computer screen
  const emptyState = (
    <li className="flex flex-col items-center px-6 py-12 text-center">
      <span className="relative grid h-14 w-14 place-items-center">
        <span className="absolute h-10 w-10 rotate-45 border border-lux-champagne" />
        <ArrowDownAZ size={18} strokeWidth={1.25} className="relative text-lux-champagne" />
      </span>
      <p className={`mt-5 font-lux-display italic text-lux-ivory ${big ? 'text-[2.25rem] leading-tight' : 'text-[1.25rem]'}`}>
        {loading ? 'Flipping through the cards…' : friends.length === 0 ? 'A blank slate.' : filter === 'unread' && !query ? 'Inbox zero.' : 'Nobody fits that.'}
      </p>
      <p className={`text-lux-taupe ${big ? 'mt-3 text-[16px]' : 'mt-1.5 text-[13px]'}`}>
        {friends.length === 0
          ? 'When a call ends and you both tap Keep in touch, they land here.'
          : filter === 'unread' && !query
            ? 'No unread notes or memes. Maybe send one first?'
            : 'Try another search or filter.'}
      </p>
    </li>
  );

  const styles = (
      <style>{`
        @keyframes luxRolIn { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        @keyframes luxDropIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        .lux-drop { animation: luxDropIn 450ms ${EASE} both }
        .lux-thread-in { animation: luxRolIn 500ms ${EASE} both }
        @media (prefers-reduced-motion: reduce) { .lux-rolodex * { animation: none !important; transition: none !important } }
      `}</style>
  );

  /* The inbox, shared by every size */
  const search = (
    <label className="mx-5 mt-3 sm:mx-8 lg:mr-5 flex h-11 shrink-0 items-center gap-3 rounded-full border border-lux-line-soft bg-lux-surface px-4 focus-within:border-lux-champagne">
      <Search size={16} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search people, debates, jots"
        aria-label="Search your Rolodex"
        enterKeyHint="search"
        className="min-w-0 flex-1 bg-transparent text-[16px] text-lux-ivory lg:text-[15px] caret-lux-champagne placeholder:text-[15px] placeholder:text-lux-taupe focus:outline-none"
      />
      {query && (
        <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="-mr-3 grid h-11 w-11 shrink-0 place-items-center text-lux-taupe">
          <X size={16} strokeWidth={1.5} />
        </button>
      )}
    </label>
  );

  const pills = (
    <div role="group" aria-label="Filter" className="flex shrink-0 gap-2 px-5 pb-2 pt-3 sm:px-8 lg:pr-5">
      {filters.map(([key, label, n]) => (
        <button
          key={key}
          type="button"
          aria-pressed={filter === key}
          onClick={() => setFilter(key)}
          className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne ${
            filter === key ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line-soft text-lux-taupe hover:border-lux-line hover:text-lux-ivory'
          }`}
        >
          {label}
          {key === 'unread' && n !== null && n > 0 && <span className="tabular-nums">{n}</span>}
        </button>
      ))}
    </div>
  );

  const people = (
    <ul className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:[scrollbar-color:var(--lux-line)_transparent] lg:[scrollbar-width:thin]">
      {shown.length === 0 && emptyState}
      {shown.map((f) => {
        const last = f.drops[f.drops.length - 1];
        const fresh = f.unread > 0;
        const active = columns && f.id === selectedId;
        return (
          <li key={f.id}>
            <button
              type="button"
              onClick={() => select(f.id)}
              aria-current={active ? 'true' : undefined}
              aria-label={`${f.handle}${fresh ? `, ${f.unread} unread` : ''}`}
              className={`flex w-full items-center gap-3.5 pl-5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne sm:pl-8 ${
                  active ? 'bg-lux-oxblood' : 'hover:bg-lux-surface active:bg-lux-surface'
                }`}
            >
              <Avatar friend={f} size={50} />
              <span className="min-w-0 flex-1 border-b border-lux-line-soft py-3.5 pr-5 sm:pr-8 lg:pr-5">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate font-lux-display text-[18px] italic leading-tight text-lux-ivory">{f.handle}</span>
                  <span className={`shrink-0 text-[12px] tabular-nums ${fresh ? 'text-lux-champagne' : 'text-lux-taupe'}`}>{short(lastAt(f))}</span>
                </span>
                <span className="mt-1 flex h-5 items-center gap-2">
                  <span className={`flex min-w-0 flex-1 items-center gap-1.5 text-[14px] ${fresh ? 'text-lux-ivory' : 'text-lux-taupe'}`}>
                    {last?.kind === 'meme' && <ImageIcon size={14} strokeWidth={1.5} className="shrink-0" />}
                    <span className="truncate">
                      {!last ? 'Someone has to go first.' : `${last.from === 'me' ? 'You: ' : ''}${last.kind === 'meme' ? 'Meme' : last.text}`}
                    </span>
                  </span>
                  {fresh ? (
                    <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-lux-garnet px-1.5 text-[11px] font-medium tabular-nums text-lux-ivory">{f.unread}</span>
                  ) : isQuiet(f) ? (
                    <span className="shrink-0 text-[11px] text-lux-taupe">Quiet</span>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  /* ── Phones and tablets: the inbox, and the conversation over the whole screen ── */
  if (!columns) {
    return (
      <div className="lux-rolodex -mx-5 -mb-10 -mt-3 sm:-mx-8">
        {styles}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-8">
          <h1 className="font-lux-display text-[2rem] italic leading-tight text-lux-ivory">Rolodex</h1>
          <Lock size={16} strokeWidth={1.5} className="text-lux-champagne" aria-hidden="true" />
        </div>
        {search}
        {pills}
        {people}
        {!loading && friends.length === 0 && (
          <div className="mx-auto max-w-[16rem]">
            <Button onClick={() => onNavigate?.('home')}>Meet someone new</Button>
          </div>
        )}
        <p className="px-5 pt-8 text-center text-[12px] text-lux-taupe">Protected screen. {footnote}</p>

        {threadOpen && selected && <Thread key={selected.id} fullscreen friend={selected} onBack={closeThread} onUpdate={update} onRemove={remove} />}
      </div>
    );
  }

  /* ── Computers: the whole window under the header ── */
  const frame = 'lux-rolodex h-[calc(100dvh-100px)] min-h-[440px] border-t border-lux-line-soft';
  if (friends.length === 0) {
    return (
      <div className={`${frame} flex flex-col items-center justify-center pb-10`}>
        {styles}
        <h1 className="sr-only">Rolodex</h1>
        <ul className="lux-thread-in">{emptyState}</ul>
        {!loading && (
          <div className="w-64">
            <Button onClick={() => onNavigate?.('home')}>Meet someone new</Button>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={`${frame} grid grid-cols-[340px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] xl:grid-cols-[370px_minmax(0,1fr)_330px] 2xl:grid-cols-[420px_minmax(0,1fr)_390px]`}>
      {styles}
      <aside aria-label="Your Rolodex" className="flex min-h-0 flex-col border-r border-lux-line-soft pt-5">
        <div className="flex shrink-0 items-center justify-between gap-3 pl-8 pr-5">
          <h1 className="font-lux-display text-[1.9rem] italic leading-tight text-lux-ivory">Rolodex</h1>
          <button
            type="button"
            onClick={() => onNavigate?.('home')}
            className="flex h-10 items-center gap-1.5 text-[13px] text-lux-champagne transition-colors duration-300 hover:text-lux-champagne-soft focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-lux-champagne"
          >
            <Plus size={16} strokeWidth={1.5} /> Meet someone
          </button>
        </div>
        {search}
        {pills}
        {people}
        <p className="flex shrink-0 items-center gap-2 border-t border-lux-line-soft py-3 pl-8 pr-5 text-[12px] text-lux-taupe">
          <Lock size={13} strokeWidth={1.5} className="shrink-0 text-lux-champagne" /> {footnote}
        </p>
      </aside>
      {selected && <Thread key={selected.id} friend={selected} onBack={closeThread} onUpdate={update} onRemove={remove} />}
    </div>
  );
};

/* ───────────────────────────── The thread ───────────────────────────── */

type Danger = null | 'remove' | 'report' | 'reported';

/** Full screen: the space above the keyboard, so the message bar stays on screen while typing. */
const useVisibleArea = (on: boolean) => {
  const read = () => ({ top: window.visualViewport?.offsetTop ?? 0, height: window.visualViewport?.height ?? window.innerHeight });
  const [area, setArea] = useState(read);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!on || !vv) return;
    const onChange = () => setArea(read());
    onChange();
    vv.addEventListener('resize', onChange);
    vv.addEventListener('scroll', onChange);
    return () => {
      vv.removeEventListener('resize', onChange);
      vv.removeEventListener('scroll', onChange);
    };
  }, [on]);
  return area;
};

/** One person: how you met, the notes and memes, your private jot, the composer, and the exits. */
const Thread: React.FC<{
  friend: Friend;
  onBack: () => void;
  onUpdate: (id: string, change: (f: Friend) => Friend) => void;
  onRemove: (id: string, already?: boolean) => void;
  /** Over the whole screen (phones and tablets), instead of beside the inbox. */
  fullscreen?: boolean;
}> = ({ friend: f, onBack, onUpdate, onRemove, fullscreen = false }) => {
  const [draft, setDraft] = useState('');
  const [tray, setTray] = useState(false); // meme picker open
  const [danger, setDanger] = useState<Danger>(null);
  const [editingMemo, setEditingMemo] = useState(false);
  const [memes, setMemes] = useState<VaultItem[]>([]);
  const { me } = useSession();
  const bodyRef = useRef<HTMLDivElement>(null);
  const blocked = leaksContact(draft);
  const [menu, setMenu] = useState(false); // the three-dot menu, when there is no details column
  const details = useMedia(DETAILS) && !fullscreen;
  const area = useVisibleArea(fullscreen);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Stay on the newest message while pictures load, the keyboard opens or the text box grows,
  // unless they have scrolled up to read.
  const pinned = useRef(true);
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => pinned.current && (el.scrollTop = el.scrollHeight));
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, []);
  // The text box grows with the note.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);
  // Full screen: the page underneath stays put.
  useEffect(() => {
    if (!fullscreen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => void (root.style.overflow = before);
  }, [fullscreen]);

  // Newest drop in view.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [f.drops.length, danger]);

  // Memes you can send: the ones in your Vault.
  useEffect(() => {
    if (import.meta.env.DEV && isDemo(f.id)) setMemes(demoMemes());
    else if (tray) fetchVault().then((v) => setMemes(v.filter((m) => m.media || m.meme).slice(0, 8))).catch((e) => showError(messageOf(e), { title: 'Couldn’t open your memes' }));
  }, [tray]);

  /** The backend checks notes before they are delivered (PRD 5.3). */
  const drop = async (d: { kind: 'note'; text: string } | { kind: 'meme'; vaultId: string }) => {
    try {
      const sent = await api(f.id).post<Drop>(`/rolodex/${f.id}/drops`, d);
      onUpdate(f.id, (p) => ({ ...p, drops: [...p.drops, sent] }));
      return true;
    } catch (e) {
      showError(messageOf(e), { title: 'Not sent' });
      return false;
    }
  };

  const sendNote = async () => {
    const text = draft.trim();
    if (!text || blocked) return;
    setDraft('');
    if (!(await drop({ kind: 'note', text }))) setDraft(text); // give it back so nothing is lost
  };

  const memoInput = (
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
          api(f.id)
            .patch(`/rolodex/${f.id}`, { memo })
            .then(() => onUpdate(f.id, (p) => ({ ...p, memo })))
            .catch((err) => showError(messageOf(err), { title: 'Note to self not saved' }));
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') (e.preventDefault(), setEditingMemo(false));
        }}
        className="min-w-0 flex-1 border-0 border-b border-lux-line bg-transparent px-0 py-0.5 text-[13px] text-lux-ivory caret-lux-champagne focus:border-lux-champagne focus:outline-none"
      />
  );

  // Confirmations for "Let them go" and "Report"
  const confirmations = danger && (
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
                api(f.id)
                  .post('/reports', { rolodexId: f.id })
                  .then(() => setDanger('reported'))
                  .catch((e) => showError(messageOf(e), { title: 'Report not sent' }))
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
  );

  const memeTray = tray && (
    <div className="mb-3">
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8">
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
              className="group relative block aspect-square w-full overflow-hidden border border-lux-line-soft transition-colors duration-300 hover:border-lux-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne"
            >
              {m.meme ? <MemeCard meme={m.meme} still /> : <img src={m.media} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" style={{ filter: 'saturate(0.75)' }} />}
              <Watermark />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 font-lux-label text-[11px] text-lux-taupe">{memes.length ? 'From your Vault · tap one to send it' : 'No memes in your Vault yet. Steal one on a call.'}</p>
    </div>
  );

  const act = (fn: () => void) => () => {
    setMenu(false);
    fn();
  };
  const item = 'flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] text-lux-ivory hover:bg-lux-oxblood active:bg-lux-oxblood focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne';
  const bar = 'grid h-11 w-11 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne';
  const howItWent = [f.verdict, `${f.seconds}s on the clock`].filter(Boolean).join(' · ');

  const conversation = (
      <>
        <header className={`relative z-20 flex shrink-0 items-center gap-2.5 border-b border-lux-line-soft bg-lux-surface pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] ${fullscreen ? 'px-1.5' : 'min-h-[68px] pl-6 pr-3'}`}>
          {fullscreen && (
            <button type="button" onClick={onBack} aria-label="Back to your Rolodex" className={`${bar} text-lux-ivory`}>
              <ArrowLeft size={21} strokeWidth={1.5} />
            </button>
          )}
          <Avatar friend={f} size={40} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-lux-display text-[1.15rem] italic leading-tight text-lux-ivory">{f.handle}</h2>
            <p className="mt-0.5 truncate text-[12px] text-lux-taupe">
              {f.vibe} · met {ago(f.metAt)}
            </p>
          </div>
          {!details && (
          <button type="button" onClick={() => setMenu((m) => !m)} aria-label="More" aria-expanded={menu} className={`${bar} ${menu ? 'text-lux-champagne' : 'text-lux-ivory'}`}>
            <MoreVertical size={20} strokeWidth={1.5} />
          </button>
          )}
          {menu && !details && (
            <>
              <div aria-hidden="true" className="fixed inset-0" onClick={() => setMenu(false)} />
              <div className="lux-drop absolute right-2 top-full mt-1 w-[min(17rem,80vw)] rounded-xl border border-lux-line bg-lux-surface py-1.5 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.95)]">
                <button type="button" className={item} onClick={act(() => setEditingMemo(true))}>
                  <PenLine size={17} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
                  <span className="min-w-0">
                    {f.memo ? 'Edit private jot' : 'Add a private jot'}
                    <span className="block truncate text-[12px] text-lux-taupe">{f.memo || 'Only you see it'}</span>
                  </span>
                </button>
                <button type="button" className={item} onClick={act(() => setDanger('remove'))}>
                  <UserMinus size={17} strokeWidth={1.5} className="shrink-0 text-lux-champagne" /> Let them go
                </button>
                <button type="button" className={item} onClick={act(() => setDanger('report'))}>
                  <Flag size={17} strokeWidth={1.5} className="shrink-0 text-lux-garnet-light" /> Report
                </button>
              </div>
            </>
          )}
        </header>

        {editingMemo && !details && (
          <div className="flex shrink-0 items-center gap-3 border-b border-lux-line-soft bg-lux-oxblood px-4 py-3">
            <PenLine size={15} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
            {memoInput}
            <span className="shrink-0 text-[12px] text-lux-taupe">Only you</span>
          </div>
        )}

        <div
          ref={bodyRef}
          onScroll={(e) => (pinned.current = e.currentTarget.scrollHeight - e.currentTarget.scrollTop - e.currentTarget.clientHeight < 48)}
          className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 pb-3 pt-4 [scrollbar-color:var(--lux-line)_transparent] [scrollbar-width:none] sm:px-6 lg:[scrollbar-width:thin]"
        >
          <div className={`${READING} flex shrink-0 grow flex-col`}>
          {/* Short conversations sit at the bottom, by the message bar. */}
          <div className="mt-auto" />
          {!details && (
          <div className="mx-auto max-w-[19rem] rounded-2xl border border-lux-line bg-[color-mix(in_srgb,var(--lux-oxblood)_55%,transparent)] px-5 py-3.5 text-center">
            <div className="text-[12px] text-lux-champagne">How it started</div>
            <p className="mt-1 font-lux-display text-[1.05rem] leading-snug text-lux-ivory">{f.debate}</p>
            <p className="mt-1 text-[12px] text-lux-taupe">
              {howItWent}
            </p>
          </div>
          )}
          <p className="mx-auto mt-2.5 max-w-[19rem] text-center text-[12px] leading-relaxed text-lux-taupe sm:max-w-none">
            Notes and memes only, sent under your handle and watermarked with your ID · {me?.viewerId}
          </p>

          {f.drops.length === 0 && <p className="py-8 text-center text-[14px] italic text-lux-taupe">Break the silence with a note or your best meme.</p>}
          <ol className="flex flex-col">
            {f.drops.map((d, i) => {
              const mine = d.from === 'me';
              const before = f.drops[i - 1];
              const newDay = !before || dayOf(before.at) !== dayOf(d.at);
              const picture = d.kind === 'meme' && (d.meme || d.media);
              return (
                <React.Fragment key={d.id}>
                  {newDay && <li className="mb-1 mt-5 text-center text-[12px] text-lux-taupe">{dayOf(d.at)}</li>}
                  <li className={`flex ${mine ? 'justify-end' : 'justify-start'} ${!newDay && before.from === d.from ? 'mt-1' : 'mt-2.5'}`}>
                    <div className={`max-w-[80%] rounded-[18px] ${mine ? 'rounded-br-[5px] bg-[color-mix(in_srgb,var(--lux-garnet)_55%,var(--lux-onyx))]' : 'rounded-bl-[5px] border border-lux-line-soft bg-lux-surface'} ${picture ? 'p-1.5' : 'px-3.5 py-2'}`}>
                      <span className="sr-only">{mine ? 'You' : f.handle}: </span>
                      {picture && (
                        <div className="relative w-[min(14rem,58vw)] overflow-hidden rounded-[13px]">
                          {d.meme ? <MemeCard meme={d.meme} /> : <img src={d.media} alt="" className="max-h-60 w-full object-cover" />}
                          <Watermark />
                        </div>
                      )}
                      {/* A drawn meme already carries its words. */}
                      {!d.meme && <p className={`whitespace-pre-wrap leading-snug text-lux-ivory [overflow-wrap:anywhere] ${picture ? 'px-1.5 pt-1.5 text-[13px]' : 'text-[15px]'}`}>{d.text}</p>}
                      <time dateTime={new Date(d.at).toISOString()} className={`block text-right text-[11px] tabular-nums ${mine ? 'text-lux-ivory opacity-75' : 'text-lux-taupe'} ${picture ? 'px-1.5 pt-1' : 'pt-0.5'}`}>
                        {clock(d.at)}
                      </time>
                    </div>
                  </li>
                </React.Fragment>
              );
            })}
          </ol>
          </div>
        </div>

        {confirmations || (
          <div className="shrink-0 border-t border-lux-line-soft bg-lux-surface px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 sm:pt-3 lg:pb-3">
            <div className={READING}>
            {memeTray && <div className="max-h-56 overflow-y-auto px-1.5 pt-1">{memeTray}</div>}
            {blocked && (
              <p role="alert" className="px-3 pb-2 text-[13px] leading-snug text-lux-garnet-light">
                That looks like a handle, link or number. Everyone stays anonymous here, so this one won’t send.
              </p>
            )}
            <div className="flex items-end gap-1.5">
              <button type="button" onClick={() => setTray((t) => !t)} aria-label={tray ? 'Close memes' : 'Send a meme'} aria-pressed={tray} className={`${bar} ${tray ? 'bg-lux-champagne text-lux-onyx' : 'text-lux-champagne'}`}>
                <ImageIcon size={21} strokeWidth={1.5} />
              </button>
              <div className={`flex min-w-0 flex-1 items-end rounded-[22px] border bg-lux-onyx transition-colors ${blocked ? 'border-lux-garnet-light' : 'border-lux-line-soft focus-within:border-lux-champagne'}`}>
                <textarea
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, NOTE_MAX))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) (e.preventDefault(), sendNote());
                  }}
                  onFocus={() => setTray(false)}
                  rows={1}
                  enterKeyHint="send"
                  placeholder="Write a note"
                  aria-label={`Note to ${f.handle}`}
                  aria-invalid={blocked || undefined}
                  className="block max-h-28 min-h-[42px] min-w-0 flex-1 resize-none bg-transparent px-4 py-[0.6rem] text-[16px] leading-[1.4] text-lux-ivory caret-lux-champagne placeholder:text-lux-taupe focus:outline-none"
                />
                {draft.length >= NOTE_MAX - 30 && <span className="shrink-0 pb-3 pr-3.5 text-[12px] tabular-nums text-lux-taupe">{NOTE_MAX - draft.length}</span>}
              </div>
              <button
                type="button"
                onPointerDown={(e) => e.preventDefault()} // keeps the keyboard open
                onClick={sendNote}
                disabled={!draft.trim() || blocked}
                aria-label="Send note"
                className={`${bar} bg-lux-garnet text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover disabled:bg-transparent disabled:text-lux-taupe`}
              >
                <Send size={18} strokeWidth={1.5} />
              </button>
            </div>
            </div>
          </div>
        )}
      </>
  );

  // On <body>, so it covers the site's header.
  if (fullscreen) {
    return createPortal(
      <section
        aria-label={`Conversation with ${f.handle}`}
        className="lux-rolodex lux-thread-in fixed inset-x-0 z-50 flex flex-col bg-lux-onyx font-lux-body text-lux-ivory antialiased"
        style={{ top: area.top, height: area.height }}
        onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}
      >
        {conversation}
      </section>,
      document.body,
    );
  }

  const pictures = f.drops.filter((d) => d.kind === 'meme' && (d.meme || d.media)).reverse(); // newest first
  const block = 'border-b border-lux-line-soft px-6 py-5';
  const label = 'text-[12px] text-lux-champagne';
  const exit = 'flex h-11 items-center gap-2 text-[13px] text-lux-taupe transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne';
  return (
    <>
      <section aria-label={`Conversation with ${f.handle}`} className="flex min-h-0 min-w-0 flex-col" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
        {conversation}
      </section>

      {details && (
        <aside aria-label={`About ${f.handle}`} className="flex min-h-0 flex-col border-l border-lux-line-soft">
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--lux-line)_transparent] [scrollbar-width:thin]">
            <div className={`${block} flex flex-col items-center py-7 text-center`}>
              <Avatar friend={f} size={84} />
              <p className="mt-4 font-lux-display text-[1.4rem] italic leading-tight text-lux-ivory">{f.handle}</p>
              <p className="mt-1 text-[13px] text-lux-taupe">
                {f.vibe} · {f.language}
              </p>
            </div>
            <div className={block}>
              <h3 className={label}>How it started</h3>
              <p className="mt-1.5 font-lux-display text-[1.1rem] leading-snug text-lux-ivory">{f.debate}</p>
              <p className="mt-1.5 text-[13px] text-lux-taupe">{howItWent}</p>
            </div>
            <div className={block}>
              <div className="flex items-center justify-between">
                <h3 className={label}>Private jot</h3>
                {!editingMemo && (
                  <button type="button" onClick={() => setEditingMemo(true)} aria-label={f.memo ? 'Edit private jot' : 'Add a private jot'} className="-my-2 -mr-2 h-9 px-2 text-[13px] text-lux-champagne hover:text-lux-champagne-soft focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne">
                    {f.memo ? 'Edit' : 'Add'}
                  </button>
                )}
              </div>
              <div className="mt-1.5 flex min-h-[1.6rem] items-center text-[14px]">
                {editingMemo ? memoInput : <p className={`min-w-0 leading-snug [overflow-wrap:anywhere] ${f.memo ? 'text-lux-ivory' : 'text-lux-taupe'}`}>{f.memo || 'Only you see it.'}</p>}
              </div>
            </div>
            {pictures.length > 0 && (
              <div className="px-6 py-5">
                <h3 className={label}>Memes swapped</h3>
                <ul className="mt-3 grid grid-cols-3 gap-2">
                  {pictures.slice(0, 9).map((d) => (
                    <li key={d.id} title={d.text} className="relative aspect-square overflow-hidden rounded-lg border border-lux-line-soft">
                      {d.meme ? <MemeCard meme={d.meme} still /> : <img src={d.media} alt={d.text} className="h-full w-full object-cover" />}
                      <Watermark />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center justify-between border-t border-lux-line-soft px-6 py-2.5">
            <button type="button" onClick={() => setDanger('remove')} className={`${exit} hover:text-lux-champagne`}>
              <UserMinus size={16} strokeWidth={1.5} /> Let them go
            </button>
            <button type="button" onClick={() => setDanger('report')} className={`${exit} hover:text-lux-garnet-light`}>
              <Flag size={16} strokeWidth={1.5} /> Report
            </button>
          </div>
        </aside>
      )}
    </>
  );
};
