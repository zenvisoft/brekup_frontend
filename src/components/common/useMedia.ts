/** True while a media query matches; follows the screen as it changes. */
import { useEffect, useState } from 'react';

/** Phones: below Tailwind's `sm`. */
export const PHONE = '(max-width: 639.98px)';

export const useMedia = (query: string, fallback = false) => {
  const [on, setOn] = useState(() => window.matchMedia?.(query).matches ?? fallback);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const onChange = () => setOn(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return on;
};
