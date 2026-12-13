/**
 * Feed: the second Playground tab, in two views.
 *  - Yours: posts you liked on your connected social accounts. "Show" puts one on the call.
 *  - Shared: everything that's been shown on this call, newest first.
 * Luxury theme: hairline cards on onyx, cards fade up gently as they scroll into view.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type LucideIcon, Archive, Check, Heart, Instagram, Music, Play, ScreenShare, Twitter, Youtube } from 'lucide-react';
import { HairlineTabs } from './Playground';
import { readVault, saveToVault } from '../vault/vaultStore';

export type Source = 'instagram' | 'youtube' | 'x' | 'spotify';
type View = 'yours' | 'shared';

export interface Post {
  id: string;
  source: Source;
  handle: string;
  time: string;
  text: string;
  /** Picture or video thumbnail. */
  media?: string;
  /** Spotify: the track. */
  track?: { title: string; artist: string };
  /** Like count, where the source has likes. */
  likes?: string;
}

export const SOURCES: Record<Source, { label: string; Icon: LucideIcon; tint: string }> = {
  instagram: { label: 'Instagram', Icon: Instagram, tint: '#e1306c' },
  youtube: { label: 'YouTube', Icon: Youtube, tint: '#ff3b30' },
  x: { label: 'X', Icon: Twitter, tint: '#e7e7e7' },
  spotify: { label: 'Spotify', Icon: Music, tint: '#1ed760' },
};

// TODO(backend): posts the member saved or liked on their connected accounts.
// Placeholder pictures from picsum.photos.
const POSTS: Post[] = [
  { id: 'p2', source: 'spotify', handle: 'Your on-repeat', time: 'today', text: 'Can’t stop playing this one.', track: { title: 'Midnight Static', artist: 'The Night Walkers' }, media: 'https://picsum.photos/seed/brk-vinyl/300/300' },
  { id: 'p4', source: 'youtube', handle: 'Slow Living', time: '1d', text: 'A 10-minute walk through a rainy Tokyo night', media: 'https://picsum.photos/seed/brk-rain/640/360' },
  { id: 'p1', source: 'instagram', handle: 'ilovebadmovies', time: '2h', text: 'Ranked every Sharknado poster. Number 4 will upset you.', media: 'https://picsum.photos/seed/brk-poster/640/420', likes: '1.2k' },
  { id: 'p6', source: 'instagram', handle: 'plantdad.diaries', time: '3d', text: 'My monstera finally put out a new leaf and I am unwell about it.', media: 'https://picsum.photos/seed/brk-plant/640/640', likes: '640' },
  { id: 'p3', source: 'x', handle: 'hottakesdaily', time: '5h', text: 'Pineapple on pizza is fine. Pineapple on a burger is a crime and I will not be taking questions.', likes: '3.4k' },
  { id: 'p7', source: 'x', handle: 'tinyobservations', time: '8h', text: 'The best part of any trip is the snack you buy at the station before you leave.', likes: '882' },
];

/** Cards fade up as they scroll into view (and again when scrolled back down to). */
const SCROLL_CSS = `
  .brk-reveal { opacity: 0; transform: translateY(24px); transition: opacity 600ms ease, transform 800ms cubic-bezier(0.22,1,0.36,1) }
  .brk-reveal[data-in] { opacity: 1; transform: none }
  @media (prefers-reduced-motion: reduce) {
    .brk-reveal { opacity: 1; transform: none; transition: none }
  }
`;
/**
 * Pops its card in when it scrolls into view of `root`. It resets only once the card is fully out
 * past the bottom edge, so scrolling back down replays the entrance; cards leaving at the top stay put.
 *
 * The observer watches an outer box that never moves. Watching the animated card itself would loop:
 * hiding moves it, which brings it back into view, which shows it again (visible as a stutter).
 */
const Reveal: React.FC<{ root: HTMLElement | null; delay: number; children: React.ReactNode }> = ({ root, delay, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setShown(true);
        else if (e.rootBounds && e.boundingClientRect.top >= e.rootBounds.bottom) setShown(false);
      },
      { root, threshold: 0, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  // Stagger only the first entrance, so cards on screen at open cascade in.
  const wait = shown && !entered ? delay : 0;

  return (
    <div ref={ref}>
      <div
        data-in={shown || undefined}
        className="brk-reveal"
        style={{ transitionDelay: `${wait}ms` }}
        onTransitionEnd={(e) => {
          if (shown && e.target === e.currentTarget) setEntered(true);
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface FeedProps {
  partnerName: string;
  /** Put a post up on the call for both of you. */
  onShare: (summary: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ partnerName, onShare }) => {
  const [view, setView] = useState<View>('yours');
  // TODO(backend): posts the partner shows arrive over the call's data channel and join this list.
  const [shared, setShared] = useState<string[]>([]); // post ids, newest first
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [stolen, setStolen] = useState<Set<string>>(() => new Set(readVault<Post>().map((p) => p.id)));
  const rootRef = useRef<HTMLDivElement>(null);
  // The Playground panel around the Feed is what actually scrolls.
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  useEffect(() => setScroller(rootRef.current?.parentElement ?? null), []);

  const posts = useMemo(() => {
    return view === 'shared'
      ? shared.map((id) => POSTS.find((p) => p.id === id)!).filter(Boolean)
      : POSTS.filter((p) => !shared.includes(p.id));
  }, [view, shared]);

  const summary = (p: Post) => `${SOURCES[p.source].label} · ${p.track ? p.track.title : p.handle}`;

  const share = (p: Post) => {
    // TODO(backend): send over the call's data channel so it opens on the partner's screen too.
    setShared((s) => [p.id, ...s.filter((id) => id !== p.id)]);
    onShare(summary(p));
  };

  // Steal: keep a shared post in your Meme Vault.
  const steal = (p: Post) => {
    saveToVault({ ...p, from: partnerName });
    setStolen((s) => new Set(s).add(p.id));
  };

  const toggleLike = (id: string) =>
    setLiked((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const views: { id: View; label: string }[] = [
    { id: 'yours', label: 'Yours' },
    { id: 'shared', label: 'Shared' },
  ];

  return (
    <div ref={rootRef} className="flex flex-col gap-4">
      <style>{SCROLL_CSS}</style>

      {/* Yours / Shared */}
      <div className="mx-auto w-full max-w-[16rem]">
        <HairlineTabs<View>
          items={views}
          value={view}
          onChange={setView}
          label="Feed"
          size="sm"
          badge={{
            shared:
              shared.length > 0 ? (
                <span key={shared.length} className="font-lux-display text-[13px] normal-case italic tracking-normal text-lux-champagne">
                  {shared.length}
                </span>
              ) : undefined,
          }}
        />
      </div>

      {posts.length === 0 && (
        <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
          <span aria-hidden="true" className="h-2.5 w-2.5 rotate-45 border border-lux-champagne" />
          <p className="font-lux-display text-xl italic text-lux-ivory">
            {view === 'shared' ? 'Nothing shared yet' : 'You’ve shown them everything'}
          </p>
          <p className="text-sm text-lux-taupe">
            {view === 'shared' ? `Tap “Show ${partnerName}” on one of your posts and it lands here.` : 'Everything you showed is in Shared.'}
          </p>
        </div>
      )}

      {posts.map((p, i) => {
        const { label, Icon } = SOURCES[p.source];
        const isLiked = liked.has(p.id);
        const inShared = view === 'shared';
        const isStolen = stolen.has(p.id);
        return (
          <Reveal key={`${view}-${p.id}`} root={scroller} delay={Math.min(i, 4) * 90}>
            <article className="border border-lux-line-soft bg-lux-onyx transition-colors duration-300 hover:border-lux-line">
              <header className="flex items-center gap-2 px-4 pt-4 text-xs">
                <span className="min-w-0 truncate font-lux-label text-[12px] text-lux-ivory">{p.handle}</span>
                <span className="shrink-0 text-lux-taupe">{p.time}</span>
                <span className="ml-auto flex shrink-0 items-center gap-2">
                  {inShared && <span className="border border-lux-champagne px-1.5 py-0.5 font-lux-label text-[11px] text-lux-champagne">You showed</span>}
                  <span className="flex items-center gap-1.5 font-lux-label text-[11px] text-lux-taupe" title={label}>
                    <Icon size={12} strokeWidth={1.5} className="shrink-0" />
                    {label}
                  </span>
                </span>
              </header>

              {p.track ? (
                <div className="mx-4 mt-3 flex items-center gap-3 border border-lux-line-soft p-2">
                  <div className="h-14 w-14 shrink-0 overflow-hidden">
                    <img src={p.media} alt="" className="h-full w-full object-cover" style={{ filter: 'saturate(0.7)' }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-lux-display text-[17px] italic text-lux-ivory">{p.track.title}</div>
                    <div className="truncate text-xs text-lux-taupe">{p.track.artist}</div>
                    {/* Little equalizer so the track feels alive */}
                    <div className="mt-1.5 flex h-3 items-end gap-[3px]" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((b) => (
                        <span
                          key={b}
                          className="w-[2px] origin-bottom bg-lux-champagne motion-reduce:animate-none"
                          style={{ height: '100%', animation: `luxEq 900ms ease-in-out ${b * 120}ms infinite alternate` }}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-lux-champagne text-lux-champagne">
                    <Play size={13} strokeWidth={1.5} fill="currentColor" />
                  </span>
                </div>
              ) : (
                <p className="px-4 pt-2.5 text-[15px] leading-snug text-lux-ivory">{p.text}</p>
              )}

              {p.track && <p className="px-4 pt-3 text-xs text-lux-taupe">{p.text}</p>}

              {p.media && !p.track && (
                <div className="relative mx-4 mt-3 overflow-hidden">
                  <img src={p.media} alt="" className="max-h-52 w-full object-cover" style={{ filter: 'saturate(0.75) contrast(1.05)' }} />
                  {p.source === 'youtube' && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="grid h-12 w-12 place-items-center rounded-full border border-lux-ivory bg-[color-mix(in_srgb,var(--lux-onyx)_45%,transparent)] text-lux-ivory backdrop-blur-sm">
                        <Play size={16} strokeWidth={1.5} fill="currentColor" />
                      </span>
                    </span>
                  )}
                </div>
              )}

              <footer className="flex items-center gap-3 px-4 pb-4 pt-3.5 text-xs">
                <button
                  type="button"
                  onClick={() => toggleLike(p.id)}
                  aria-pressed={isLiked}
                  className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-lux-garnet-light' : 'text-lux-taupe hover:text-lux-ivory'}`}
                >
                  <Heart size={15} strokeWidth={1.5} fill={isLiked ? 'currentColor' : 'none'} />
                  {p.likes}
                </button>
                {inShared ? (
                  <button
                    type="button"
                    onClick={() => steal(p)}
                    disabled={isStolen}
                    className="ml-auto flex items-center gap-2 border border-lux-line px-3 py-2 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne disabled:pointer-events-none disabled:border-transparent disabled:text-lux-champagne"
                  >
                    {isStolen ? <Check size={13} strokeWidth={1.5} /> : <Archive size={13} strokeWidth={1.5} />}
                    {isStolen ? 'In your Vault' : 'Steal'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => share(p)}
                    className="ml-auto flex items-center gap-2 bg-lux-garnet px-3 py-2 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover"
                  >
                    <ScreenShare size={13} strokeWidth={1.5} />
                    Show {partnerName}
                  </button>
                )}
              </footer>
            </article>
          </Reveal>
        );
      })}

      {/* TODO: link to account settings once connecting accounts exists. */}
      <p className="px-2 pb-1 text-center text-[11px] text-lux-taupe">
        {view === 'yours' ? 'Posts you liked on your connected accounts. Only you can see these until you show one.' : `Posts shown on this call, newest first.`}
      </p>
    </div>
  );
};