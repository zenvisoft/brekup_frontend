/**
 * Meme Vault: everything you stole on a call. Built from the PRD:
 *  - Steal on a call saves a meme here for good; the vault is your social currency (4.4, MEM-2).
 *  - Free members get a base capacity; expansions come with Brekup Plus (7).
 *  - Memes can be sent to Rolodex friends: notes and memes only, no chat (4.6, ROL-1, D6).
 *  - A protected screen: no screenshots in the native apps, a watermark with your anonymous ID on web (5.5).
 *  - Only anonymous handles are ever shown (6.3).
 * Same look as Profile: dark glass panels, cream neobrutal cards, pointer-following glow behind.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  Archive,
  ArrowDownUp,
  Check,
  Crown,
  EyeOff,
  Heart,
  Lock,
  Play,
  Search,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { AppPage } from '../shell/TopNav';
import { NEO_CSS, POP } from '../call/neo';
import { FluidGlow } from '../call/FluidGlow';
import { Popup } from '../call/Popup';
import { Button } from '../onboarding/components/ui';
import { type Post, type Source, SOURCES } from '../call/Feed';
import { readVault, removeFromVault, VAULT_CAPACITY } from './vaultStore';

const PINK = 'var(--brk-cherry-500)';
const COBALT = 'var(--brk-cobalt-400)';
const INK = 'var(--brk-bg-ink)';
const CREAM = '#FFF6E8';
const BOING = 'cubic-bezier(0.34,1.56,0.64,1)';

type Loot = Post & { stolenAt: number; from: string; debate?: string };

const DAY = 86_400_000;
const now = Date.now();

// TODO(backend): GET /me/vault. Demo loot so the page has something to show until stealing is wired up.
// Placeholder pictures from picsum.photos.
const DEMO: Loot[] = [
  { id: 'd1', source: 'instagram', handle: 'catsdoingtaxes', time: '', text: 'Me pretending to understand my own budget spreadsheet.', media: 'https://picsum.photos/seed/brk-cat/640/520', likes: '48k', from: 'Electric Kiwi #519', debate: 'Is texting “K” grounds for a breakup?', stolenAt: now - 2 * 3_600_000 },
  { id: 'd2', source: 'x', handle: 'unhingedfoodie', time: '', text: 'Cereal is a soup. Milk is the broth. I have never been more right about anything.', likes: '12.1k', from: 'Neon Mango #412', debate: 'Is cereal technically a cold soup?', stolenAt: now - 1 * DAY },
  { id: 'd3', source: 'youtube', handle: 'Tiny Kitchen Disasters', time: '', text: 'Making a three-course dinner in a hotel kettle (it went badly)', media: 'https://picsum.photos/seed/brk-kettle/640/360', from: 'Velvet Comet #77', stolenAt: now - 2 * DAY },
  { id: 'd4', source: 'spotify', handle: 'Shared on a call', time: '', text: 'Their 2am song. Now it’s yours too.', track: { title: 'Paper Planets', artist: 'Lo-Fi Laundromat' }, media: 'https://picsum.photos/seed/brk-vinyl2/300/300', from: 'Electric Kiwi #519', stolenAt: now - 4 * DAY },
  { id: 'd5', source: 'instagram', handle: 'ducks.with.jobs', time: '', text: 'Senior duck. Junior attitude.', media: 'https://picsum.photos/seed/brk-duck/640/700', likes: '9.8k', from: 'Quiet Thunder #3', debate: 'Is pineapple on pizza a dealbreaker?', stolenAt: now - 6 * DAY },
  { id: 'd6', source: 'x', handle: 'officegossip', time: '', text: 'Nobody: … My brain at 3am: remember that thing you said in 2014?', likes: '31k', from: 'Neon Mango #412', stolenAt: now - 9 * DAY },
];

// TODO(backend): GET /me/rolodex. People you both tapped Keep in Touch with.
const ROLODEX = ['Neon Mango #412', 'Electric Kiwi #519', 'Velvet Comet #77', 'Quiet Thunder #3'];

// TODO(backend): the member's anonymous viewer ID, for the watermark.
const VIEWER_ID = 'BRK·207·SOLAR';

type Sort = 'new' | 'old';

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d}d ago`;
};

/** Tiled, faint "your ID" watermark over protected media (PRD 5.5, web deterrent). */
const watermark = (() => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='90'><text x='0' y='55' transform='rotate(-18 90 45)' font-family='monospace' font-size='11' font-weight='700' fill='white' fill-opacity='0.28'>${VIEWER_ID}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const Watermark: React.FC = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: watermark }} />
);

/** Dark glass panel, same as Profile's. */
const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <section
    className={`rounded-[28px] border border-white/10 ${className}`}
    style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent))' }}
  >
    {children}
  </section>
);

/** Source sticker, as on the call's Feed cards. */
const SourceTag: React.FC<{ source: Source }> = ({ source }) => {
  const { label, Icon, tint } = SOURCES[source];
  return (
    <span className="flex shrink-0 rotate-2 items-center gap-1 rounded-md border-2 px-1.5 py-0.5 text-[10px] font-black uppercase" style={{ borderColor: INK, background: tint, color: INK }}>
      <Icon size={11} strokeWidth={3} /> {label}
    </span>
  );
};

/** The meme itself: picture, video thumbnail, track or plain text post. */
const LootBody: React.FC<{ item: Loot; large?: boolean }> = ({ item, large }) => {
  const { tint } = SOURCES[item.source];
  if (item.track) {
    return (
      <div className="flex items-center gap-3 rounded-xl border-2 bg-white p-2" style={{ borderColor: INK }}>
        <div className={`relative shrink-0 overflow-hidden rounded-lg border-2 ${large ? 'h-24 w-24' : 'h-14 w-14'}`} style={{ borderColor: INK }}>
          <img src={item.media} alt="" className="h-full w-full object-cover" />
          <Watermark />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`truncate font-display font-black ${large ? 'text-lg' : 'text-sm'}`}>{item.track.title}</div>
          <div className="truncate text-xs font-semibold text-black/60">{item.track.artist}</div>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2" style={{ borderColor: INK, background: tint }}>
          <Play size={14} fill="currentColor" />
        </span>
      </div>
    );
  }
  if (item.media) {
    return (
      <div className="relative overflow-hidden rounded-xl border-2" style={{ borderColor: INK }}>
        <img src={item.media} alt="" className={`w-full object-cover ${large ? 'max-h-[46vh]' : ''}`} />
        <Watermark />
        {item.source === 'youtube' && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-11 w-11 place-items-center rounded-full border-2" style={{ borderColor: INK, background: tint, boxShadow: `3px 3px 0 0 ${INK}` }}>
              <Play size={17} fill="currentColor" />
            </span>
          </span>
        )}
      </div>
    );
  }
  // Text post: big quote on a coloured slab, like a sticker.
  return (
    <div className="rounded-xl border-2 bg-white px-4 py-5" style={{ borderColor: INK }}>
      <p className={`font-display font-black leading-snug ${large ? 'text-2xl' : 'text-[17px]'}`}>“{item.text}”</p>
    </div>
  );
};

export interface VaultPageProps {
  onNavigate?: (page: AppPage) => void;
}

export const VaultPage: React.FC<VaultPageProps> = ({ onNavigate }) => {
  // Real steals first, then demo loot that hasn't been released.
  const [items, setItems] = useState<Loot[]>(() => {
    const real = readVault<Loot>().map((v) => ({ ...v, from: v.from ?? 'A stranger', stolenAt: v.stolenAt ?? Date.now() }));
    const ids = new Set(real.map((r) => r.id));
    return [...real, ...DEMO.filter((d) => !ids.has(d.id))];
  });
  const [sort, setSort] = useState<Sort>('new');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const count = items.length;
  const full = count >= VAULT_CAPACITY;
  const fillPct = Math.min(100, (count / VAULT_CAPACITY) * 100);

  // Who you've stolen the most from.
  const topSupplier = useMemo(() => {
    const tally = new Map<string, number>();
    items.forEach((i) => tally.set(i.from, (tally.get(i.from) ?? 0) + 1));
    return [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  }, [items]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((i) => !q || [i.text, i.handle, i.from, i.debate, i.track?.title, i.track?.artist].some((s) => s?.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'new' ? b.stolenAt - a.stolenAt : a.stolenAt - b.stolenAt));
  }, [items, sort, query]);

  const open = items.find((i) => i.id === openId) ?? null;

  // TODO(backend): DELETE /me/vault/:id
  const release = (id: string) => {
    removeFromVault(id);
    setItems((all) => all.filter((i) => i.id !== id));
    setOpenId(null);
  };

  const enter = (i: number) => ({ animation: `brkVaultIn 600ms cubic-bezier(0.22,1,0.36,1) ${i * 70}ms both` });

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        ${NEO_CSS}
        @keyframes brkVaultIn { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        @keyframes brkSafeIn { from { opacity: 0; transform: translateY(20px) rotate(6deg) } to { opacity: 1; transform: rotate(1.5deg) } }
        @keyframes brkLootIn { from { opacity: 0; transform: translateY(28px) rotate(var(--tilt)) scale(0.92) } to { opacity: 1; transform: none } }
        .brk-loot { animation: brkLootIn 650ms ${BOING} both }
        @media (prefers-reduced-motion: reduce) { .brk-vault * { animation: none !important } }
      `}</style>

      <FluidGlow color={PINK} />

      <div className="brk-vault relative flex flex-col gap-6">
        {/* ── Hero: intro + the safe ─────────────────────────────── */}
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
          <div style={enter(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-brk-text-smoke">
              <Lock size={13} /> Protected screen · no screenshots
            </span>
            <h1 className="mt-4 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.1rem]">
              The Meme Vault.
              <br />
              <span style={{ color: PINK }}>Finders keepers.</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-brk-text-smoke">
              Every meme you tapped <b className="text-brk-text-cream">Steal</b> on lives here for good. Strangers came and went, the memes stayed.
              Send the best ones to your Rolodex people.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={18} />} arrow={false} className="!w-auto">
                Go steal more
              </Button>
              <Button variant="secondary" onClick={() => onNavigate?.('rolodex')} icon={<Send size={18} />} arrow={false} className="!w-auto">
                Rolodex
              </Button>
            </div>
          </div>

          {/* The safe: capacity, top supplier, Plus expansion */}
          <div className="relative mx-auto w-full max-w-[440px] pb-3 pr-3">
            <div
              className="relative overflow-hidden rounded-[30px] border-[3px] p-6"
              style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `12px 12px 0 0 ${COBALT}`, animation: 'brkSafeIn 700ms cubic-bezier(0.22,1,0.36,1) both', transform: 'rotate(1.5deg)' }}
            >
              <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider opacity-60">
                <span>Vault capacity</span>
                <span>Free tier</span>
              </div>

              <div className="mt-3 flex items-end gap-2">
                <span className="font-display text-[4.2rem] font-black leading-[0.85] tabular-nums">{count}</span>
                <span className="mb-1 font-display text-xl font-black opacity-40">/ {VAULT_CAPACITY}</span>
                <span
                  className="mb-2 ml-auto -rotate-3 rounded-md border-2 px-2 py-0.5 text-[10px] font-black uppercase text-white"
                  style={{ borderColor: INK, background: full ? PINK : 'var(--brk-cobalt-500)' }}
                >
                  {full ? 'Bursting' : count > VAULT_CAPACITY * 0.8 ? 'Getting snug' : 'Plenty of room'}
                </span>
              </div>

              {/* Chunky segmented meter, ten slots */}
              <div className="mt-4 grid grid-cols-10 gap-1" role="meter" aria-valuemin={0} aria-valuemax={VAULT_CAPACITY} aria-valuenow={count} aria-label="Vault space used">
                {Array.from({ length: 10 }, (_, i) => {
                  const slot = Math.max(0, Math.min(1, fillPct / 10 - i));
                  return (
                    <span key={i} className="relative h-5 overflow-hidden rounded-[5px] border-2" style={{ borderColor: INK }}>
                      <span className="absolute inset-y-0 left-0" style={{ width: `${slot * 100}%`, background: i % 2 ? COBALT : PINK }} />
                    </span>
                  );
                })}
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-dashed pt-3" style={{ borderColor: INK }}>
                  <dt className="flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide opacity-60">
                    <Trophy size={12} strokeWidth={3} /> Top supplier
                  </dt>
                  <dd className="truncate font-display font-black">{topSupplier ? `${topSupplier[0]} (${topSupplier[1]})` : 'Nobody yet'}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-[11px] font-extrabold uppercase tracking-wide opacity-60">Last heist</dt>
                  <dd className="font-display font-black">{count ? ago(Math.max(...items.map((i) => i.stolenAt))) : 'Never'}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 bg-white px-3.5 py-2.5" style={{ borderColor: INK }}>
                <Crown size={18} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-black">Bigger vault with Plus</div>
                  <div className="text-[12px] font-semibold opacity-60">Room for your entire meme heist.</div>
                </div>
                <span className="rotate-2 rounded-md border-2 px-1.5 py-0.5 text-[10px] font-black uppercase text-white" style={{ borderColor: INK, background: PINK }}>
                  Soon
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Toolbar: search, sort ──────────────────────────────── */}
        <div style={enter(2)}>
          <Panel className="p-3">
            <div className="flex gap-2">
              <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3.5 text-sm focus-within:border-white/30">
                <Search size={15} className="shrink-0 text-brk-text-smoke" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your loot"
                  aria-label="Search your vault"
                  className="min-w-0 flex-1 bg-transparent placeholder:text-brk-text-smoke focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="text-brk-text-smoke hover:text-brk-text-cream">
                    <X size={14} />
                  </button>
                )}
              </label>
              <button
                type="button"
                onClick={() => setSort((s) => (s === 'new' ? 'old' : 'new'))}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3.5 text-xs font-bold text-brk-text-smoke transition-colors hover:text-brk-text-cream"
              >
                <ArrowDownUp size={14} /> {sort === 'new' ? 'Newest' : 'Oldest'}
              </button>
            </div>
          </Panel>
        </div>

        {/* ── The loot ───────────────────────────────────────────── */}
        {shown.length === 0 ? (
          <Panel className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-16 w-16 -rotate-6 place-items-center rounded-2xl border-[3px]" style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `6px 6px 0 0 ${PINK}` }}>
              <Archive size={28} strokeWidth={2.5} />
            </span>
            <p className="mt-5 font-display text-xl font-extrabold">{count === 0 ? 'Vault’s empty. Suspiciously clean.' : 'Nothing matches that.'}</p>
            <p className="mt-1.5 max-w-sm text-sm text-brk-text-smoke">
              {count === 0
                ? 'When someone shows you a meme on a call, tap Steal. It lands here, forever yours.'
                : 'Try a different search. The loot is in here somewhere.'}
            </p>
            {count === 0 && (
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={18} />} arrow={false} className="mt-6 !w-auto">
                Find a table
              </Button>
            )}
          </Panel>
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {shown.map((item, i) => {
              const pop = POP[i % POP.length];
              const tilt = i % 2 ? 4 : -4;
              return (
                <div key={item.id} className="brk-loot mb-6 break-inside-avoid pb-2 pr-2" style={{ ['--tilt' as string]: `${tilt}deg`, animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <article
                    className="brk-neo overflow-hidden rounded-2xl border-[3px]"
                    style={{ borderColor: INK, background: CREAM, color: INK, ['--pop' as string]: pop } as React.CSSProperties}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(item.id)}
                      aria-label={`Open: ${item.track?.title ?? item.text}`}
                      className="block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brk-cobalt-400"
                    >
                      <header className="flex items-center gap-2 px-3.5 pt-3 text-xs">
                        <span className="min-w-0 truncate font-display text-[13px] font-black">{item.handle}</span>
                        <span className="ml-auto">
                          <SourceTag source={item.source} />
                        </span>
                      </header>
                      <div className="px-3.5 pt-3">
                        <LootBody item={item} />
                      </div>
                      {(item.media || item.track) && <p className="px-3.5 pt-2.5 text-[13px] font-bold leading-snug">{item.text}</p>}
                    </button>

                    <footer className="mt-3 flex items-center gap-2 border-t-2 border-dashed px-3.5 py-2.5 text-[11px]" style={{ borderColor: INK }}>
                      <span className="min-w-0 truncate font-semibold opacity-60">
                        Lifted from <b className="opacity-100">{item.from}</b> · {ago(item.stolenAt)}
                      </span>
                      {item.likes && (
                        <span className="ml-auto flex shrink-0 items-center gap-1 font-bold">
                          <Heart size={12} strokeWidth={2.5} /> {item.likes}
                        </span>
                      )}
                    </footer>
                  </article>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Fine print ─────────────────────────────────────────── */}
        <div style={enter(4)} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[12px] text-brk-text-smoke">
          <span className="flex items-center gap-1.5">
            <EyeOff size={13} /> Only you can see your vault.
          </span>
          <span>On web, everything here carries a faint watermark with your anonymous ID. Leaks are traceable. Don’t be that person.</span>
        </div>
      </div>

      <LootDialog item={open} onClose={() => setOpenId(null)} onRelease={release} />
    </div>
  );
};

/** One meme, up close: where it came from, send it to a Rolodex friend, or let it go. */
const LootDialog: React.FC<{ item: Loot | null; onClose: () => void; onRelease: (id: string) => void }> = ({ item, onClose, onRelease }) => {
  const titleId = useId();
  const [mode, setMode] = useState<'view' | 'send' | 'release'>('view');
  const [sentTo, setSentTo] = useState<Set<string>>(new Set());

  // Fresh state for each meme opened.
  useEffect(() => {
    setMode('view');
    setSentTo(new Set());
  }, [item?.id]);

  // Keep the last item around while the popup animates closed.
  const [shown, setShown] = useState(item);
  useEffect(() => {
    if (item) setShown(item);
  }, [item]);
  if (!shown) return null;

  // TODO(backend): POST /rolodex/:handle/memes. Passes the safety filter first (PRD 5.3).
  const send = (who: string) => setSentTo((s) => new Set(s).add(who));

  return (
    <Popup open={!!item} onClose={onClose} labelledBy={titleId} width={620}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <SourceTag source={shown.source} />
            <span className="text-xs text-brk-text-smoke">{shown.handle}</span>
          </div>
          <h2 id={titleId} className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight">
            Lifted from <span style={{ color: PINK }}>{shown.from}</span>
          </h2>
          <p className="mt-1 text-[13px] text-brk-text-smoke">
            {ago(shown.stolenAt)}
            {shown.debate && (
              <>
                {' '}
                · while arguing <i className="text-brk-text-cream">{shown.debate}</i>
              </>
            )}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 transition-colors hover:bg-white/10">
          <X size={18} />
        </button>
      </div>

      <div className="mt-5 rounded-2xl border-[3px] p-3.5" style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `6px 6px 0 0 ${COBALT}` }}>
        <LootBody item={shown} large />
        {(shown.media || shown.track) && <p className="px-1 pt-3 font-display text-[15px] font-bold leading-snug">{shown.text}</p>}
      </div>

      {mode === 'view' && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => setMode('send')} icon={<Send size={18} />} arrow={false}>
            Send to a friend
          </Button>
          <Button variant="secondary" onClick={() => setMode('release')} icon={<Trash2 size={18} />} arrow={false}>
            Release
          </Button>
        </div>
      )}

      {mode === 'send' && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="font-display text-base font-extrabold">Who deserves this?</p>
            <button type="button" onClick={() => setMode('view')} className="text-xs font-bold text-brk-text-smoke hover:text-brk-text-cream">
              Back
            </button>
          </div>
          <p className="mt-0.5 text-[12px] text-brk-text-smoke">Your Rolodex only. It arrives anonymously, like everything else here.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {ROLODEX.map((who) => {
              const sent = sentTo.has(who);
              return (
                <li key={who}>
                  <button
                    type="button"
                    onClick={() => send(who)}
                    disabled={sent}
                    className="flex w-full items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-white/[0.08] disabled:cursor-default"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-black text-white" style={{ background: sent ? 'var(--brk-cobalt-500)' : PINK }}>
                      {sent ? <Check size={14} strokeWidth={3} /> : who.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{who}</span>
                    <span className="text-xs font-bold" style={{ color: sent ? COBALT : undefined }}>
                      {sent ? 'Sent' : <Send size={14} className="text-brk-text-smoke" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {mode === 'release' && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/25 p-4">
          <p className="font-display text-base font-extrabold">Let it go?</p>
          <p className="mt-1 text-[13px] text-brk-text-smoke">It leaves your vault for good. You’d have to steal it again, and {shown.from} may never show it twice.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => onRelease(shown.id)} icon={<Trash2 size={18} />} arrow={false}>
              Release it
            </Button>
            <Button variant="secondary" onClick={() => setMode('view')} arrow={false}>
              Keep it
            </Button>
          </div>
        </div>
      )}

      <p className="mt-5 flex items-center gap-1.5 text-[11px] text-white/45">
        <Lock size={12} /> Watermarked with your ID · {VIEWER_ID}
      </p>
    </Popup>
  );
};
