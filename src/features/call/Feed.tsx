/**
 * Feed: the second Playground tab, in two views.
 *  - Yours: posts you liked on your connected social accounts. "Show" puts one on the call.
 *  - Shared: everything that's been shown on this call, newest first.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { type LucideIcon, Archive, Check, Heart, Instagram, Music, Play, ScreenShare, Twitter, Youtube } from 'lucide-react';
import { POP } from './neo';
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

const BOING = 'cubic-bezier(0.34,1.56,0.64,1)';

/** Brand pink for stickers and the Show button. */
const PINK_FILL = 'var(--brk-cherry-500)';

/**
 * Scroll motion. Cards drop in with a tilt as they scroll into view (and again when scrolled back down to),
 * and the whole list leans with scroll speed like jelly, then wobbles back upright.
 */
const SCROLL_CSS = `
  .brk-reveal { opacity: 0; transform: translateY(56px) rotate(var(--tilt)) scale(0.86); transition: opacity 350ms ease, transform 700ms ${BOING} }
  .brk-reveal[data-in] { opacity: 1; transform: none }
  .brk-jelly { transform: skewY(var(--brk-skew, 0deg)) scaleY(var(--brk-squash, 1)); transform-origin: 50% 50% }
  @media (prefers-reduced-motion: reduce) {
    .brk-reveal { opacity: 1; transform: none; transition: none }
    .brk-jelly { transform: none }
  }
`;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Pops its card in when it scrolls into view of `root`. It resets only once the card is fully out
 * past the bottom edge, so scrolling back down replays the entrance; cards leaving at the top stay put.
 *
 * The observer watches an outer box that never moves. Watching the animated card itself would loop:
 * hiding moves it, which brings it back into view, which shows it again (visible as a stutter).
 */
const Reveal: React.FC<{ root: HTMLElement | null; tilt: number; delay: number; children: React.ReactNode }> = ({ root, tilt, delay, children }) => {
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
        style={{ ['--tilt' as string]: `${tilt}deg`, transitionDelay: `${wait}ms` }}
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
  color: string;
  partnerName: string;
  /** Put a post up on the call for both of you. */
  onShare: (summary: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ color, partnerName, onShare }) => {
  const [view, setView] = useState<View>('yours');
  // TODO(backend): posts the partner shows arrive over the call's data channel and join this list.
  const [shared, setShared] = useState<string[]>([]); // post ids, newest first
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [stolen, setStolen] = useState<Set<string>>(() => new Set(readVault<Post>().map((p) => p.id)));
  const rootRef = useRef<HTMLDivElement>(null);
  // The Playground panel around the Feed is what actually scrolls.
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  useEffect(() => setScroller(rootRef.current?.parentElement ?? null), []);

  // Jelly: lean the cards with scroll speed, then spring back upright once scrolling stops.
  useEffect(() => {
    const root = rootRef.current;
    if (!scroller || !root || prefersReducedMotion()) return;
    let last = scroller.scrollTop;
    let skew = 0;
    let raf = 0;
    let running = false;
    const tick = () => {
      const top = scroller.scrollTop;
      const v = top - last;
      last = top;
      const target = Math.max(-8, Math.min(8, v * 0.4));
      skew += (target - skew) * 0.2;
      root.style.setProperty('--brk-skew', `${skew.toFixed(2)}deg`);
      root.style.setProperty('--brk-squash', `${1 - Math.min(Math.abs(skew), 8) * 0.006}`);
      if (v !== 0 || Math.abs(skew) > 0.05) raf = requestAnimationFrame(tick);
      else {
        root.style.setProperty('--brk-skew', '0deg');
        root.style.setProperty('--brk-squash', '1');
        running = false;
      }
    };
    const onScroll = () => {
      if (running) return;
      running = true;
      last = scroller.scrollTop;
      raf = requestAnimationFrame(tick);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [scroller]);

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
      <div className="px-1">
        <div role="tablist" aria-label="Feed" className="relative grid grid-cols-2 rounded-full bg-white/[0.05] p-1 text-xs font-bold">
          <span
            aria-hidden="true"
            className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white/15 transition-transform duration-500"
            style={{ transitionTimingFunction: BOING, transform: view === 'shared' ? 'translateX(100%)' : 'none' }}
          />
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              onClick={() => setView(v.id)}
              className={`relative flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 transition-colors ${
                view === v.id ? 'text-brk-text-cream' : 'text-brk-text-smoke hover:text-brk-text-cream'
              }`}
            >
              {v.label}
              {v.id === 'shared' && shared.length > 0 && (
                <span
                  key={shared.length}
                  className="brk-fun grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-extrabold text-brk-bg-ink"
                  style={{ background: color, animation: `brkBoing 550ms ${BOING}` }}
                >
                  {shared.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {posts.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
          <span className="text-4xl" aria-hidden="true">
            {view === 'shared' ? '👀' : '🎉'}
          </span>
          <p className="font-display text-base font-extrabold">
            {view === 'shared' ? 'Nothing shared yet' : 'You’ve shown them everything!'}
          </p>
          <p className="text-sm text-brk-text-smoke">
            {view === 'shared' ? `Tap “Show ${partnerName}” on one of your posts and it lands here.` : 'Everything you showed is in Shared.'}
          </p>
        </div>
      )}

      {posts.map((p, i) => {
        const { label, Icon, tint } = SOURCES[p.source];
        const isLiked = liked.has(p.id);
        const inShared = view === 'shared';
        const isStolen = stolen.has(p.id);
        // Neobrutalist card: flat cream, thick ink outline, hard offset shadow in a brand colour.
        const pop = POP[i % POP.length];
        return (
          <Reveal key={`${view}-${p.id}`} root={scroller} tilt={i % 2 ? 5 : -5} delay={Math.min(i, 4) * 80}>
            <div className="brk-jelly">
              <article
                className="brk-neo mx-1 mb-1.5 mr-2.5 rounded-2xl border-[3px] border-brk-bg-ink bg-[var(--brk-text-cream)] text-brk-bg-ink"
                style={
                  {
                    '--pop': pop,
                  } as React.CSSProperties
                }
              >
                <header className="flex items-center gap-2 px-3.5 pt-3 text-xs">
                  <span className="min-w-0 truncate font-display text-[13px] font-black">{p.handle}</span>
                  <span className="shrink-0 font-semibold text-black/50">{p.time}</span>
                  <span className="ml-auto flex shrink-0 items-center gap-1.5">
                    {inShared && (
                      <span className="-rotate-3 rounded-md border-2 border-brk-bg-ink px-1.5 py-0.5 text-[10px] font-black uppercase" style={{ background: PINK_FILL }}>
                        You showed
                      </span>
                    )}
                    <span
                      className="flex rotate-2 items-center gap-1 rounded-md border-2 border-brk-bg-ink px-1.5 py-0.5 text-[10px] font-black uppercase"
                      style={{ background: tint }}
                      title={label}
                    >
                      <Icon size={11} strokeWidth={3} className="shrink-0" />
                      {label}
                    </span>
                  </span>
                </header>
    
                {p.track ? (
                  <div className="mx-3.5 mt-3 flex items-center gap-3 rounded-xl border-2 border-brk-bg-ink bg-white p-2">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 border-brk-bg-ink">
                      <img src={p.media} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-sm font-black">{p.track.title}</div>
                      <div className="truncate text-xs font-semibold text-black/60">{p.track.artist}</div>
                      {/* Little equalizer so the track feels alive */}
                      <div className="mt-1.5 flex h-3 items-end gap-[3px]" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((b) => (
                          <span
                            key={b}
                            className="w-[3px] origin-bottom rounded-full bg-brk-bg-ink motion-reduce:animate-none"
                            style={{ height: '100%', animation: `brkEq 900ms ease-in-out ${b * 120}ms infinite alternate` }}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-brk-bg-ink text-brk-bg-ink" style={{ background: tint }}>
                      <Play size={14} fill="currentColor" />
                    </span>
                  </div>
                ) : (
                  <p className="px-3.5 pt-2 font-display text-[15px] font-bold leading-snug">{p.text}</p>
                )}
    
                {p.track && <p className="px-3.5 pt-2.5 text-xs font-semibold text-black/60">{p.text}</p>}
    
                {p.media && !p.track && (
                  <div className="relative mx-3.5 mt-3 overflow-hidden rounded-xl border-2 border-brk-bg-ink">
                    <img src={p.media} alt="" className="max-h-52 w-full object-cover" />
                    {p.source === 'youtube' && (
                      <span className="absolute inset-0 grid place-items-center">
                        <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-brk-bg-ink text-brk-bg-ink shadow-[3px_3px_0_0_var(--brk-bg-ink)]" style={{ background: tint }}>
                          <Play size={17} fill="currentColor" />
                        </span>
                      </span>
                    )}
                  </div>
                )}
    
                <footer className="flex items-center gap-3 px-3.5 pb-3.5 pt-3 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => toggleLike(p.id)}
                    aria-pressed={isLiked}
                    className="flex items-center gap-1 transition-transform active:scale-90"
                  >
                    <Heart size={15} strokeWidth={2.5} fill={isLiked ? 'var(--brk-cherry-500)' : 'none'} className={isLiked ? 'text-[var(--brk-cherry-500)]' : ''} />
                    {p.likes}
                  </button>
                  {inShared ? (
                    <button
                      type="button"
                      onClick={() => steal(p)}
                      disabled={isStolen}
                      className="brk-neo-btn ml-auto flex items-center gap-1.5 rounded-lg border-2 border-brk-bg-ink px-3 py-1.5 font-black text-brk-bg-ink disabled:pointer-events-none disabled:translate-x-[3px] disabled:translate-y-[3px] disabled:shadow-none"
                      style={{ background: isStolen ? 'white' : 'var(--brk-cobalt-400)' }}
                    >
                      {isStolen ? <Check size={13} strokeWidth={3} /> : <Archive size={13} strokeWidth={3} />}
                      {isStolen ? 'In your Vault' : 'Steal'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => share(p)}
                      className="brk-neo-btn ml-auto flex items-center gap-1.5 rounded-lg border-2 border-brk-bg-ink px-3 py-1.5 font-black text-brk-bg-ink"
                      style={{ background: PINK_FILL }}
                    >
                      <ScreenShare size={13} strokeWidth={3} />
                      Show {partnerName}
                    </button>
                  )}
                </footer>
              </article>
            </div>
          </Reveal>
        );
      })}

      {/* TODO: link to account settings once connecting accounts exists. */}
      <p className="px-2 pb-1 text-center text-[11px] text-brk-text-smoke">
        {view === 'yours' ? 'Posts you liked on your connected accounts. Only you can see these until you show one.' : `Posts shown on this call, newest first.`}
      </p>
    </div>
  );
};
