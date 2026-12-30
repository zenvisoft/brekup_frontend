/** A meme that was just dropped: it slams onto both screens, stays a few seconds, and both can react. */
import React, { useEffect, useRef, useState } from 'react';
import { Archive, Check, X } from 'lucide-react';
import { showError } from '../../../components/common/ErrorToast';
import { messageOf } from '../../../services/api';
import { stealPost } from '../../vault/vaultStore';
import type { Post } from '../posts';
import { MemeCard } from './MemeCard';
import { ReactionBar } from './Reactions';

const SHOW_MS = 7000;

export interface Drop {
  id: number;
  post: Post;
  mine: boolean;
}

export const MemeStage: React.FC<{
  drop: Drop | null;
  partnerName: string;
  callId: string;
  onReact: (kind: number) => void;
  onDone: () => void;
  /** Where it sits: over their video on large screens, near the top on phones. */
  className?: string;
  /** Phones: the meme beside its buttons, low enough to keep both faces in view. */
  compact?: boolean;
}> = ({ drop, partnerName, callId, onReact, onDone, className = '', compact = false }) => {
  const [leaving, setLeaving] = useState(false);
  const [stolen, setStolen] = useState<'no' | 'yes'>('no');
  const [held, setHeld] = useState(false); // someone is reacting or reading: stay a little longer
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    setLeaving(false);
    setStolen('no');
    setHeld(false);
  }, [drop?.id]);
  useEffect(() => {
    if (!drop || held) return;
    const id = window.setTimeout(() => setLeaving(true), SHOW_MS);
    return () => window.clearTimeout(id);
  }, [drop, held]);
  useEffect(() => {
    if (!held) return;
    const id = window.setTimeout(() => setHeld(false), 1500);
    return () => window.clearTimeout(id);
  }, [held]);
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => done.current(), 320);
    return () => window.clearTimeout(id);
  }, [leaving]);

  if (!drop?.post.meme) return null;
  const { post, mine } = drop;
  const steal = () =>
    stealPost(callId, post.id)
      .then(() => setStolen('yes'))
      .catch((e) => showError(messageOf(e), { title: 'Not stolen' }));

  const react = (k: number) => {
    setHeld(true);
    onReact(k);
  };
  const from = mine ? 'You dropped this' : `From ${partnerName}`;
  const fuse = <span aria-hidden="true" className="block h-[3px] origin-left bg-lux-champagne" style={held ? undefined : { animation: `memeFuse ${SHOW_MS}ms linear both` }} />;
  const stealButton = !mine && (
    <button
      type="button"
      onClick={steal}
      disabled={stolen === 'yes'}
      className="flex h-9 shrink-0 items-center gap-1.5 border border-lux-line px-2.5 font-lux-label text-[11px] text-lux-ivory transition-colors hover:border-lux-champagne hover:text-lux-champagne disabled:border-transparent disabled:text-lux-champagne"
    >
      {stolen === 'yes' ? <Check size={13} strokeWidth={1.5} /> : <Archive size={13} strokeWidth={1.5} />} {stolen === 'yes' ? 'Stolen' : 'Steal'}
    </button>
  );
  const entrance = { animation: leaving ? 'memeAway 300ms ease-in both' : 'memeSlam 620ms cubic-bezier(0.2,0.9,0.3,1) both', ['--from-x' as string]: mine ? '30vw' : '-30vw' } as React.CSSProperties;

  if (compact) {
    return (
      <div className={`pointer-events-none z-40 ${className}`}>
        <div
          key={drop.id}
          role="status"
          aria-label={mine ? 'You dropped a meme' : `${partnerName} dropped a meme`}
          className="pointer-events-auto border-2 border-lux-ivory bg-lux-onyx shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]"
          style={entrance}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_9rem]">
            <MemeCard meme={post.meme!} />
            <div className="flex min-w-0 flex-col justify-between p-1.5">
              <div className="flex items-center justify-between gap-1 pl-1">
                <span className="min-w-0 truncate font-lux-label text-[11px] text-lux-champagne">{mine ? 'Yours' : 'Theirs'}</span>
                <button type="button" aria-label="Close the meme" onClick={() => setLeaving(true)} className="grid h-10 w-10 shrink-0 place-items-center text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne">
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
              {stealButton && <div className="pl-1">{stealButton}</div>}
              <ReactionBar className="flex-wrap !gap-0" onReact={react} />
            </div>
          </div>
          {fuse}
        </div>
      </div>
    );
  }

  return (
    <div className={`pointer-events-none z-40 flex justify-center ${className}`}>
      <div
        key={drop.id}
        role="status"
        aria-label={mine ? 'You dropped a meme' : `${partnerName} dropped a meme`}
        className="pointer-events-auto w-[min(300px,72vw)]"
        style={entrance}
      >
        <div className="border-2 border-lux-ivory bg-lux-onyx shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]">
          <div className="relative">
            <MemeCard meme={post.meme!} />
            <button type="button" aria-label="Close the meme" onClick={() => setLeaving(true)} className="absolute -right-5 -top-5 grid h-11 w-11 place-items-center rounded-full border-2 border-lux-ivory bg-lux-onyx text-lux-ivory focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lux-champagne">
              <X size={20} strokeWidth={2.25} />
            </button>
          </div>
          {fuse}
          <div className="flex items-center justify-between gap-2 px-3 pt-2.5">
            <span className="min-w-0 truncate font-lux-label text-[11px] text-lux-champagne">{from}</span>
            {stealButton}
          </div>
          <ReactionBar
            className="px-1.5 pb-1.5 pt-1"
            onReact={react}
          />
        </div>
      </div>
    </div>
  );
};
