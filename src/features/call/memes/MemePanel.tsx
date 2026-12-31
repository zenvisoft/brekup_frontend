/**
 * Memes: the second Playground tab.
 *  - Drop: ready-made memes. One tap throws it onto both screens.
 *  - Make: your own words over a character you shuffle until it's right.
 *  - Shown: everything dropped on this call; theirs can be stolen for your Vault.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Archive, Check, Dices, Send } from 'lucide-react';
import { showError } from '../../../components/common/ErrorToast';
import { http, messageOf } from '../../../services/api';
import type { CallSession } from '../../../services/realtime';
import { fetchVault, stealPost } from '../../vault/vaultStore';
import { HairlineTabs } from '../HairlineTabs';
import type { Post } from '../posts';
import { MemeCard } from './MemeCard';
import { ReactionBar } from './Reactions';
import { BACKGROUNDS, BODIES, EXTRAS, EYES, type Look, type Meme, MOUTHS } from './types';

type View = 'drop' | 'make' | 'shown';
type Cat = 'all' | 'dating' | 'desi' | 'work' | 'chaos';
const CATS: { id: Cat; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'dating', label: 'Dating' },
  { id: 'desi', label: 'Desi' },
  { id: 'work', label: 'Work' },
  { id: 'chaos', label: 'Chaos' },
];
const LINE_MAX = 60;
const IDEAS: [string, string][] = [
  ['Me explaining my hobby', 'you, nodding politely'],
  ['This call so far', 'honestly, a movie'],
  ['When the timer hits 10 seconds', 'suddenly I have so much to say'],
  ['My opinion on pineapple pizza', 'louder than necessary'],
];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const randomLook = (): Look => [Math.floor(Math.random() * BACKGROUNDS.length), Math.floor(Math.random() * BODIES.length), pick(EYES), pick(MOUTHS), pick(EXTRAS)];
const shuffled = <T,>(list: T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

export interface MemePanelProps {
  partnerName: string;
  session: CallSession;
  /** Everything dropped so far, newest first. */
  shown: { post: Post; mine: boolean }[];
  /** Puts one on both screens. Resolves to a message when it could not be sent. */
  onDrop: (what: { post: Post } | { made: Pick<Meme, 'top' | 'bottom' | 'look'> }) => Promise<string | null>;
  onReact: (kind: number) => void;
  /** Phones: smaller cards, so more fit under the two videos. */
  compact?: boolean;
}

const label = 'font-lux-label text-[12px]';

export const MemePanel: React.FC<MemePanelProps> = ({ partnerName, session, shown, onDrop, onReact, compact = false }) => {
  const [view, setView] = useState<View>('drop');
  const [cat, setCat] = useState<Cat>('all');
  const [library, setLibrary] = useState<Post[]>([]);
  const [stolen, setStolen] = useState<Set<string>>(new Set());
  useEffect(() => {
    // A new order every call, so the first row isn't always the same.
    http.get<Post[]>('/feed').then((all) => setLibrary(shuffled(all.filter((p) => p.meme)))).catch((e) => showError(messageOf(e), { title: 'Couldn’t load the memes' }));
  }, []);
  useEffect(() => {
    // Again on every visit: one may have been stolen straight from the video.
    fetchVault().then((v) => setStolen(new Set(v.map((i) => i.postId)))).catch(() => {});
  }, [view]);

  // A short pause between drops, so a double tap doesn't send two.
  const busy = useRef(false);
  const send = async (what: Parameters<typeof onDrop>[0]) => {
    if (busy.current) return false;
    busy.current = true;
    window.setTimeout(() => (busy.current = false), 900);
    const problem = await onDrop(what);
    if (problem) showError(problem, { title: 'Meme not sent' });
    return problem === null;
  };

  /* Make your own */
  const [look, setLook] = useState<Look>(randomLook);
  const [[top, bottom], setLines] = useState<[string, string]>(['', '']);
  const [spin, setSpin] = useState(0);
  const idea = useRef(pick(IDEAS)).current;
  const empty = !top.trim() && !bottom.trim();
  const change = <K extends 0 | 1 | 2 | 3 | 4>(i: K, value: Look[K]) => setLook((l) => l.map((v, k) => (k === i ? value : v)) as unknown as Look);
  const cycle = (i: 2 | 3 | 4, list: readonly string[]) => change(i, list[(list.indexOf(look[i] as string) + 1) % list.length] as never);

  const steal = (id: string) =>
    stealPost(session.callId, id)
      .then(() => setStolen((s) => new Set(s).add(id)))
      .catch((e) => showError(messageOf(e), { title: 'Not stolen' }));

  const input = 'h-12 w-full border border-lux-line-soft bg-lux-onyx px-3.5 text-[16px] text-lux-ivory outline-none transition-colors placeholder:text-lux-taupe placeholder:opacity-60 focus:border-lux-champagne';
  const list = library.filter((p) => cat === 'all' || p.meme!.cat === cat);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mx-auto w-full max-w-[19rem] shrink-0">
        <HairlineTabs<View>
          items={[
            { id: 'drop', label: 'Drop' },
            { id: 'make', label: 'Make' },
            { id: 'shown', label: 'Shown' },
          ]}
          value={view}
          onChange={setView}
          label="Memes"
          size="sm"
          badge={{ shown: shown.length ? <span key={shown.length} className="lux-pop font-lux-display text-[13px] italic tracking-normal text-lux-champagne">{shown.length}</span> : undefined }}
        />
      </div>

      <div key={view} className={`lux-page min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${compact ? 'pt-2.5' : 'pt-4'} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
        {view === 'drop' && (
          <>
            <div role="group" aria-label="Kind of meme" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={cat === c.id}
                  onClick={() => setCat(c.id)}
                  className={`h-9 shrink-0 border px-3 ${label} transition-colors duration-300 ${cat === c.id ? 'border-lux-champagne bg-lux-champagne text-lux-onyx' : 'border-lux-line-soft text-lux-taupe hover:text-lux-ivory'}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <ul key={cat} className={`lux-stagger grid pb-2 ${compact ? 'grid-cols-3 gap-2' : 'grid-cols-2 gap-3'}`}>
              {list.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => send({ post: p })}
                    aria-label={`Drop: ${p.text}`}
                    className="group relative block w-full border border-lux-line-soft transition-[transform,border-color] duration-300 hover:-rotate-1 hover:scale-[1.03] hover:border-lux-champagne active:scale-95 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne"
                  >
                    <MemeCard meme={p.meme!} still />
                    <span className={`pointer-events-none absolute inset-0 grid place-items-center bg-[rgba(10,7,8,0.55)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${label} text-lux-ivory`}>
                      <span className="flex items-center gap-2"><Send size={15} strokeWidth={1.5} /> Drop it</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {view === 'make' && (
          <form
            className="mx-auto flex max-w-[22rem] flex-col gap-3 pb-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!empty && (await send({ made: { top: top.trim(), bottom: bottom.trim(), look } }))) {
                setLines(['', '']);
                setLook(randomLook());
              }
            }}
          >
            <div className={`relative mx-auto w-full ${compact ? 'max-w-[8.5rem]' : 'max-w-[13rem]'}`}>
              <div key={spin} className={spin ? 'lux-spin-in' : ''}>
                <MemeCard meme={{ top: top || (empty ? idea[0] : ''), bottom: bottom || (empty ? idea[1] : ''), look }} />
              </div>
              <button
                type="button"
                onClick={() => {
                  setLook(randomLook());
                  setSpin((n) => n + 1);
                }}
                aria-label="Shuffle the character"
                title="Shuffle"
                className="absolute -right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-lux-champagne bg-lux-onyx text-lux-champagne shadow-xl transition-[transform,background-color,color] duration-300 hover:rotate-45 hover:bg-lux-champagne hover:text-lux-onyx active:scale-90"
              >
                <Dices size={21} strokeWidth={1.5} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ['Eyes', () => cycle(2, EYES)],
                  ['Mouth', () => cycle(3, MOUTHS)],
                  ['Extra', () => cycle(4, EXTRAS)],
                  ['Colour', () => setLook((l) => [(l[0] + 1) % BACKGROUNDS.length, (l[1] + 3) % BODIES.length, l[2], l[3], l[4]])],
                ] as [string, () => void][]
              ).map(([name, fn]) => (
                <button key={name} type="button" onClick={fn} className={`h-10 border border-lux-line-soft font-lux-label text-[11px] text-lux-ivory transition-colors hover:border-lux-champagne active:bg-lux-oxblood`}>
                  {name}
                </button>
              ))}
            </div>
            <input aria-label="Top line" value={top} maxLength={LINE_MAX} placeholder={idea[0]} onChange={(e) => setLines([e.target.value, bottom])} className={input} />
            <input aria-label="Bottom line" value={bottom} maxLength={LINE_MAX} placeholder={idea[1]} onChange={(e) => setLines([top, e.target.value])} className={input} />
            <button
              type="submit"
              disabled={empty}
              className={`flex h-12 items-center justify-center gap-2.5 bg-lux-garnet ${label} text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover disabled:bg-transparent disabled:text-lux-taupe disabled:ring-1 disabled:ring-inset disabled:ring-lux-line-soft`}
            >
              <Send size={16} strokeWidth={1.5} /> Drop it on {partnerName}
            </button>
          </form>
        )}

        {view === 'shown' &&
          (shown.length ? (
            <ul className="lux-stagger grid grid-cols-2 gap-3 pb-2">
              {shown.map(({ post, mine }) => (
                <li key={`${mine}-${post.id}`} className="border border-lux-line-soft">
                  <MemeCard meme={post.meme!} still />
                  <div className="flex h-11 items-center justify-between gap-2 px-2.5">
                    <span className="truncate text-[12px] text-lux-taupe">{mine ? 'You' : 'Them'}</span>
                    {!mine && (
                      <button type="button" onClick={() => steal(post.id)} disabled={stolen.has(post.id)} className={`flex h-9 items-center gap-1.5 px-1 font-lux-label text-[11px] text-lux-champagne`}>
                        {stolen.has(post.id) ? <Check size={13} strokeWidth={1.5} /> : <Archive size={13} strokeWidth={1.5} />} {stolen.has(post.id) ? 'Stolen' : 'Steal'}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
              <p className="font-lux-display text-xl italic text-lux-ivory">No memes yet. Suspicious.</p>
              <p className="text-sm text-lux-taupe">Drop one first. {partnerName} will feel obliged to answer.</p>
            </div>
          ))}
      </div>

      {/* Always at hand: a reaction needs no meme */}
      <ReactionBar onReact={onReact} className={`shrink-0 border-t border-lux-line-soft ${compact ? 'pt-1' : 'mt-2 pt-2'}`} />
    </div>
  );
};
