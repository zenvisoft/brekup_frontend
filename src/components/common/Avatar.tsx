/** A person's photo, filling its frame; their initials when there is none or it doesn't load. */
import React, { useEffect, useState } from 'react';

export const initialsOf = (name?: string) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0]!.toUpperCase())
    .join('') || 'Y';

export const Avatar: React.FC<{ src?: string | null; name?: string; className?: string }> = ({ src, name, className = '' }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? (
    // Google refuses some photo requests that say which site they come from.
    <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full w-full object-cover" />
  ) : (
    <span className={`font-lux-display italic text-lux-champagne ${className}`}>{initialsOf(name)}</span>
  );
};
