/**
 * Meme Vault: everything you stole on a call. Built from the PRD:
 *  - Steal on a call saves a meme here for good; the vault is your social currency (4.4, MEM-2).
 *  - Free members get a base capacity; expansions come with Brekup Plus (7).
 *  - Memes can be sent to Rolodex friends: notes and memes only, no chat (4.6, ROL-1, D6).
 *  - A protected screen: no screenshots in the native apps, a watermark with your anonymous ID on web (5.5).
 *  - Only anonymous handles are ever shown (6.3).
 * Luxury theme, same as Profile: a black-and-champagne capacity card, hairline meme cards in a masonry grid,
 * Playfair italic for names and quotes, the quiet garnet glow behind.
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
import { FluidGlow } from '../call/FluidGlow';
import { Popup } from '../call/Popup';
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';
import { type Post, type Source, SOURCES } from '../call/Feed';
import { readVault, removeFromVault, VAULT_CAPACITY } from './vaultStore';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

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
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='90'><text x='0' y='55' transform='rotate(-18 90 45)' font-family='monospace' font-size='11' font-weight='700' fill='white' fill-opacity='0.22'>${VIEWER_ID}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const Watermark: React.FC = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: watermark }} />
);

/** Hairline panel on a smoky surface, same as Profile's. */
const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <section className={`border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-surface)_70%,transparent)] backdrop-blur-sm ${className}`}>{children}</section>
);

/** Where the meme came from: small icon + spaced label. */
const SourceTag: React.FC<{ source: Source }> = ({ source }) => {
  const { label, Icon } = SOURCES[source];
  return (
    <span className="flex shrink-0 items-center gap-1.5 font-lux-label text-[11px] text-lux-taupe">
      <Icon size={12} strokeWidth={1.5} /> {label}
    </span>
  );
};

const GRADE = { filter: 'saturate(0.75) contrast(1.05)' };

/** The meme itself: picture, video thumbnail, track or plain text post. */
const LootBody: React.FC<{ item: Loot; large?: boolean }> = ({ item, large }) => {
  if (item.track) {
    return (
      <div className="flex items-center gap-3.5 border border-lux-line-soft p-2.5">
        <div className={`relative shrink-0 overflow-hidden ${large ? 'h-24 w-24' : 'h-14 w-14'}`}>
          <img src={item.media} alt="" className="h-full w-full object-cover" style={GRADE} />
          <Watermark />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`truncate font-lux-display italic text-lux-ivory ${large ? 'text-[1.5rem]' : 'text-[17px]'}`}>{item.track.title}</div>
          <div className="mt-0.5 truncate text-xs text-lux-taupe">{item.track.artist}</div>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-lux-champagne text-lux-champagne">
          <Play size={13} strokeWidth={1.5} fill="currentColor" />
        </span>
      </div>
    );
  }
  if (item.media) {
    return (
      <div className="relative overflow-hidden">
        <img src={item.media} alt="" className={`w-full object-cover ${large ? 'max-h-[46vh]' : ''}`} style={GRADE} />
        <Watermark />
        <span aria-hidden="true" className="pointer-events-none absolute inset-1.5 border border-lux-line" />
        {item.source === 'youtube' && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-lux-ivory bg-[color-mix(in_srgb,var(--lux-onyx)_45%,transparent)] text-lux-ivory backdrop-blur-sm">
              <Play size={16} strokeWidth={1.5} fill="currentColor" />
            </span>
          </span>
        )}
      </div>
    );
  }
  // Text post: a pull quote between champagne marks.
  return (
    <div className="relative border-y border-lux-line px-2 py-6 text-center">
      <span aria-hidden="true" className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-lux-champagne" />
      <p className={`font-lux-display italic leading-snug text-lux-ivory ${large ? 'text-[1.8rem]' : 'text-[1.3rem]'}`}>“{item.text}”</p>
      <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rotate-45 bg-lux-champagne" />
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

  const enter = (i: number) => ({ animation: `luxVaultIn 800ms ${EASE} ${i * 80}ms both` });
  const label = full ? 'Full' : count > VAULT_CAPACITY * 0.8 ? 'Getting snug' : 'Plenty of room';

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @keyframes luxVaultIn { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @keyframes luxLootIn { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: none } }
        .lux-loot { animation: luxLootIn 800ms ${EASE} both }
        @media (prefers-reduced-motion: reduce) { .lux-vault * { animation: none !important } }
      `}</style>

      <FluidGlow color="var(--lux-garnet)" lux />

      <div className="lux-vault relative flex flex-col gap-6">
        {/* ── Hero: intro + the safe ─────────────────────────────── */}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16">
          <div style={enter(0)}>
            <Eyebrow>
              <Lock size={12} strokeWidth={1.5} /> Protected screen · no screenshots
            </Eyebrow>
            <h1 className="mt-6 font-lux-display text-[2.6rem] uppercase leading-[0.94] tracking-[-0.04em] sm:text-[3.6rem]">
              The Meme Vault.
              <br />
              <Accent>Finders keepers.</Accent>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-lux-taupe">
              Every meme you tapped <span className="text-lux-ivory">Steal</span> on lives here for good. Strangers came and went, the memes stayed. Send the best
              ones to your Rolodex people.
            </p>
            {/* Two equal halves on one line */}
            <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={17} strokeWidth={1.5} />} arrow={false} className="!px-4">
                Go steal more
              </Button>
              <Button variant="secondary" onClick={() => onNavigate?.('rolodex')} icon={<Send size={17} strokeWidth={1.5} />} arrow={false} className="!px-4">
                Rolodex
              </Button>
            </div>
          </div>

          {/* The safe: capacity, top supplier, Plus expansion */}
          <div className="relative mx-auto w-full max-w-[460px]">
            <div
              className="relative border border-lux-champagne p-7 shadow-[0_50px_90px_-30px_rgba(0,0,0,0.95)] sm:p-8"
              style={{
                background: 'radial-gradient(90% 70% at 0% 0%, color-mix(in srgb, var(--lux-oxblood) 90%, transparent), transparent 70%), var(--lux-onyx)',
                animation: `luxVaultIn 900ms ${EASE} both`,
              }}
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-2 border border-lux-line" />
              <div className="relative flex items-center justify-between font-lux-label text-[11px] text-lux-taupe">
                <span>Vault capacity</span>
                <span className="text-lux-champagne">Free tier</span>
              </div>

              <div className="relative mt-4 flex items-end gap-2">
                <span className="font-lux-display text-[4.6rem] italic leading-[0.85] tabular-nums text-lux-ivory">{count}</span>
                <span className="mb-1.5 font-lux-label text-[14px] text-lux-taupe">/ {VAULT_CAPACITY}</span>
                <span className={`mb-2.5 ml-auto border px-2 py-0.5 font-lux-label text-[11px] ${full ? 'border-lux-garnet bg-lux-garnet text-lux-ivory' : 'border-lux-champagne text-lux-champagne'}`}>
                  {label}
                </span>
              </div>

              {/* Ten diamonds, filling with champagne */}
              <div
                className="relative mt-6 flex justify-between px-1"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={VAULT_CAPACITY}
                aria-valuenow={count}
                aria-label="Vault space used"
              >
                {Array.from({ length: 10 }, (_, i) => {
                  const slot = Math.max(0, Math.min(1, fillPct / 10 - i));
                  return (
                    <span key={i} className="relative h-3.5 w-3.5 rotate-45 overflow-hidden border border-lux-champagne">
                      <span className="absolute inset-0 origin-left bg-lux-champagne" style={{ transform: `scaleX(${slot})` }} />
                    </span>
                  );
                })}
              </div>

              <dl className="relative mt-7 text-sm">
                <div className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft py-3">
                  <dt className="flex shrink-0 items-center gap-1.5 font-lux-label text-[11px] text-lux-taupe">
                    <Trophy size={12} strokeWidth={1.5} className="text-lux-champagne" /> Top supplier
                  </dt>
                  <dd className="truncate font-lux-display italic text-lux-ivory">{topSupplier ? `${topSupplier[0]} (${topSupplier[1]})` : 'Nobody yet'}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft py-3">
                  <dt className="font-lux-label text-[11px] text-lux-taupe">Last heist</dt>
                  <dd className="font-lux-display italic text-lux-ivory">{count ? ago(Math.max(...items.map((i) => i.stolenAt))) : 'Never'}</dd>
                </div>
              </dl>

              <div className="relative mt-3 flex items-center gap-3.5 border border-lux-line bg-lux-oxblood px-4 py-3">
                <Crown size={18} strokeWidth={1.25} className="shrink-0 text-lux-champagne" />
                <div className="min-w-0 flex-1">
                  <div className="font-lux-label text-[12px] text-lux-ivory">Bigger vault with Plus</div>
                  <div className="mt-0.5 text-[12px] text-lux-taupe">Room for your entire meme heist.</div>
                </div>
                <span className="border border-lux-champagne px-1.5 py-0.5 font-lux-label text-[11px] text-lux-champagne">Soon</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Toolbar: search, sort ──────────────────────────────── */}
        <div style={enter(2)}>
          <div className="flex items-center gap-4 border-b border-lux-line pb-1">
            <label className="flex h-12 min-w-0 flex-1 items-center gap-3 text-[15px]">
              <Search size={16} strokeWidth={1.5} className="shrink-0 text-lux-champagne" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your loot"
                aria-label="Search your vault"
                className="min-w-0 flex-1 bg-transparent text-lux-ivory caret-lux-champagne placeholder:text-lux-taupe placeholder:opacity-70 focus:outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="text-lux-taupe hover:text-lux-champagne">
                  <X size={15} strokeWidth={1.5} />
                </button>
              )}
            </label>
            <span className="hidden font-lux-label text-[12px] text-lux-taupe sm:inline">
              <span className="font-lux-display text-[15px] normal-case italic tracking-normal text-lux-champagne">{shown.length}</span> pieces
            </span>
            <button
              type="button"
              onClick={() => setSort((s) => (s === 'new' ? 'old' : 'new'))}
              className="flex h-10 shrink-0 items-center gap-2 border border-lux-line-soft px-3.5 font-lux-label text-[12px] text-lux-taupe transition-colors hover:border-lux-champagne hover:text-lux-champagne"
            >
              <ArrowDownUp size={13} strokeWidth={1.5} /> {sort === 'new' ? 'Newest' : 'Oldest'}
            </button>
          </div>
        </div>

        {/* ── The loot ───────────────────────────────────────────── */}
        {shown.length === 0 ? (
          <Panel className="flex flex-col items-center px-6 py-16 text-center">
            <span className="relative grid h-16 w-16 place-items-center">
              <span className="absolute h-11 w-11 rotate-45 border border-lux-champagne" />
              <Archive size={20} strokeWidth={1.25} className="relative text-lux-champagne" />
            </span>
            <p className="mt-6 font-lux-display text-[1.6rem] italic text-lux-ivory">{count === 0 ? 'Vault’s empty. Suspiciously clean.' : 'Nothing matches that.'}</p>
            <p className="mt-2 max-w-sm text-sm text-lux-taupe">
              {count === 0 ? 'When someone shows you a meme on a call, tap Steal. It lands here, forever yours.' : 'Try a different search. The loot is in here somewhere.'}
            </p>
            {count === 0 && (
              <Button onClick={() => onNavigate?.('home')} icon={<Sparkles size={17} strokeWidth={1.5} />} arrow={false} className="mt-8 !w-auto">
                Find a table
              </Button>
            )}
          </Panel>
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {shown.map((item, i) => (
              <div key={item.id} className="lux-loot mb-6 break-inside-avoid" style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}>
                <article className="group border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-surface)_80%,transparent)] transition-colors duration-500 hover:border-lux-line">
                  <button
                    type="button"
                    onClick={() => setOpenId(item.id)}
                    aria-label={`Open: ${item.track?.title ?? item.text}`}
                    className="block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-lux-champagne"
                  >
                    <header className="flex items-center gap-2 px-5 pt-4">
                      <span className="min-w-0 truncate font-lux-label text-[12px] text-lux-ivory">{item.handle}</span>
                      <span className="ml-auto">
                        <SourceTag source={item.source} />
                      </span>
                    </header>
                    <div className="px-5 pt-4">
                      <LootBody item={item} />
                    </div>
                    {(item.media || item.track) && <p className="px-5 pt-3.5 text-[14px] leading-snug text-lux-ivory">{item.text}</p>}
                  </button>

                  <footer className="mt-4 flex items-center gap-2 border-t border-lux-line-soft px-5 py-3 text-[12px]">
                    <span className="min-w-0 truncate text-lux-taupe">
                      Lifted from <span className="font-lux-display italic text-lux-champagne">{item.from}</span> · {ago(item.stolenAt)}
                    </span>
                    {item.likes && (
                      <span className="ml-auto flex shrink-0 items-center gap-1 text-lux-taupe">
                        <Heart size={12} strokeWidth={1.5} /> {item.likes}
                      </span>
                    )}
                  </footer>
                </article>
              </div>
            ))}
          </div>
        )}

        {/* ── Fine print ─────────────────────────────────────────── */}
        <div style={enter(4)} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-lux-line pt-6 text-[12px] text-lux-taupe">
          <span className="flex items-center gap-1.5 font-lux-label text-[12px]">
            <EyeOff size={13} strokeWidth={1.5} className="text-lux-champagne" /> Only you can see your vault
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
    <Popup open={!!item} onClose={onClose} labelledBy={titleId} width={640} lux className="p-6 sm:p-9">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <SourceTag source={shown.source} />
            <span className="font-lux-label text-[11px] text-lux-ivory">{shown.handle}</span>
          </div>
          <h2 id={titleId} className="mt-4 font-lux-display text-[2rem] uppercase leading-[0.95] tracking-[-0.03em]">
            Lifted from <Accent>{shown.from}</Accent>
          </h2>
          <p className="mt-3 text-[13px] text-lux-taupe">
            {ago(shown.stolenAt)}
            {shown.debate && (
              <>
                {' '}
                · while arguing <span className="font-lux-display italic text-lux-ivory">{shown.debate}</span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid h-10 w-10 shrink-0 place-items-center border border-lux-line-soft text-lux-taupe transition-colors hover:border-lux-champagne hover:text-lux-champagne"
        >
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-6 border border-lux-line bg-lux-surface p-4">
        <LootBody item={shown} large />
        {(shown.media || shown.track) && <p className="px-1 pt-4 text-[15px] leading-snug text-lux-ivory">{shown.text}</p>}
      </div>

      {mode === 'view' && (
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => setMode('send')} icon={<Send size={17} strokeWidth={1.5} />} arrow={false}>
            Send to a friend
          </Button>
          <Button variant="secondary" onClick={() => setMode('release')} icon={<Trash2 size={17} strokeWidth={1.5} />} arrow={false}>
            Release
          </Button>
        </div>
      )}

      {mode === 'send' && (
        <div className="mt-7">
          <div className="flex items-center justify-between">
            <p className="font-lux-display text-[1.4rem] italic text-lux-ivory">Who deserves this?</p>
            <button type="button" onClick={() => setMode('view')} className="font-lux-label text-[12px] text-lux-taupe hover:text-lux-ivory">
              Back
            </button>
          </div>
          <p className="mt-1 text-[12px] text-lux-taupe">Your Rolodex only. It arrives anonymously, like everything else here.</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {ROLODEX.map((who) => {
              const sent = sentTo.has(who);
              return (
                <li key={who}>
                  <button
                    type="button"
                    onClick={() => send(who)}
                    disabled={sent}
                    className={`flex w-full items-center gap-3 border px-3.5 py-3 text-left text-sm transition-colors duration-300 disabled:cursor-default ${
                      sent ? 'border-lux-champagne bg-lux-oxblood' : 'border-lux-line-soft hover:border-lux-line'
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-lux-display text-[13px] italic ${
                        sent ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line text-lux-champagne'
                      }`}
                    >
                      {sent ? <Check size={14} strokeWidth={1.5} /> : who.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-lux-ivory">{who}</span>
                    {sent ? (
                      <span className="font-lux-label text-[11px] text-lux-champagne">Sent</span>
                    ) : (
                      <Send size={14} strokeWidth={1.5} className="text-lux-taupe" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {mode === 'release' && (
        <div className="mt-7 border-l border-lux-garnet-light bg-lux-oxblood p-5">
          <p className="font-lux-display text-[1.4rem] italic text-lux-ivory">Let it go?</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-lux-taupe">
            It leaves your vault for good. You’d have to steal it again, and {shown.from} may never show it twice.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => onRelease(shown.id)} icon={<Trash2 size={17} strokeWidth={1.5} />} arrow={false}>
              Release it
            </Button>
            <Button variant="secondary" onClick={() => setMode('view')} arrow={false}>
              Keep it
            </Button>
          </div>
        </div>
      )}

      <p className="mt-6 flex items-center gap-1.5 font-lux-label text-[11px] text-lux-taupe">
        <Lock size={12} strokeWidth={1.5} /> Watermarked with your ID · {VIEWER_ID}
      </p>
    </Popup>
  );
};