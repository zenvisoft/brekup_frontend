/** One word of a headline that changes every few seconds. Screen readers only hear the first. */
import React, { useEffect, useState } from 'react';

export const WordSwap: React.FC<{ words: string[]; every?: number }> = ({ words, every = 3200 }) => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => !document.hidden && setI((n) => (n + 1) % words.length), every);
    return () => window.clearInterval(id);
  }, [words.length, every]);
  return (
    <>
      <span className="sr-only">{words[0]}</span>
      {/* The longest word keeps the space, so nothing around it moves. */}
      <span aria-hidden="true" className="inline-grid">
        {words.map((w, n) => (
          <span key={w} className={`[grid-area:1/1] ${n === i ? 'lux-swap' : 'invisible'}`}>
            {w}
          </span>
        ))}
      </span>
    </>
  );
};
