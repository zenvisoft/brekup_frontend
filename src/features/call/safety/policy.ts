/**
 * When to blur their video, decided from what the models say about each checked picture.
 * No timers, no browser: plain functions, so every rule here can be tested on its own.
 *
 * The limits come from measuring clean video-call footage. When in doubt it blurs, and a mistake clears by itself.
 */

/** Scores from 0 to 1. */
export interface View {
  explicit: number;
  sexy: number;
}

export interface Scan {
  /** The whole picture, and the same picture mirrored: a second opinion. */
  views: [View, View];
  /** A closer look at one part, or null when the device is too slow for it. */
  close: View | null;
  face: number;
}

/**
 * checking: blurred until the video has proved clean (start of a call, or their camera just came on)
 * clear:    shown
 * hidden:   blurred because something was found
 */
export type Phase = 'checking' | 'clear' | 'hidden';

export interface Safety {
  phase: Phase;
  /** Clean pictures in a row. */
  clean: number;
  /** Suspicious pictures in a row. */
  suspect: number;
  /** A face was seen since checking began. */
  face: boolean;
  /** How often it was hidden in this call; each time it stays hidden for longer. */
  times: number;
  hiddenAt: number;
}

export const LIMITS = {
  sure: 0.6, // either view this high: blur now
  sureMean: 0.45, // both views together this high: blur now
  suspect: 0.25, // both views together this high, twice in a row: blur
  close: 0.95, // close-ups raise false alarms on clothed people, so they need to be very sure, twice in a row
  sexy: 0.9,
  face: 0.4,
  cleanWithFace: 2, // clean pictures before the video is shown, with a face in view...
  cleanWithoutFace: 8, // ...and without one (dark room, turned away), so a call never stays blurred for good
  cleanAfterHidden: 4,
  hiddenMs: [4_000, 10_000, 20_000],
};

export const START: Safety = { phase: 'checking', clean: 0, suspect: 0, face: false, times: 0, hiddenAt: 0 };

export type Verdict = 'explicit' | 'suspect' | 'clean';

export const judge = ({ views: [a, b], close }: Scan): Verdict => {
  const mean = (a.explicit + b.explicit) / 2;
  if (Math.max(a.explicit, b.explicit) >= LIMITS.sure || mean >= LIMITS.sureMean) return 'explicit';
  if (mean >= LIMITS.suspect || (a.sexy + b.sexy) / 2 >= LIMITS.sexy || (close?.explicit ?? 0) >= LIMITS.close) return 'suspect';
  return 'clean';
};

export const next = (s: Safety, scan: Scan, now: number): Safety => {
  const verdict = judge(scan);
  const suspect = verdict === 'clean' ? 0 : s.suspect + 1;
  if (verdict === 'explicit' || suspect >= 2) {
    // While it is hidden, every new find starts the wait again.
    return { ...s, phase: 'hidden', clean: 0, suspect, times: s.phase === 'hidden' ? s.times : s.times + 1, hiddenAt: now };
  }
  const clean = verdict === 'clean' ? s.clean + 1 : 0;
  const after = { ...s, clean, suspect, face: s.face || (verdict === 'clean' && scan.face >= LIMITS.face) };
  if (s.phase === 'checking') {
    const enough = clean >= (after.face ? LIMITS.cleanWithFace : LIMITS.cleanWithoutFace);
    return enough ? { ...after, phase: 'clear' } : after;
  }
  if (s.phase === 'hidden') {
    const wait = LIMITS.hiddenMs[Math.min(s.times, LIMITS.hiddenMs.length) - 1];
    return clean >= LIMITS.cleanAfterHidden && now - s.hiddenAt >= wait ? { ...after, phase: 'clear' } : after;
  }
  return after;
};

/** Their camera came back or the check had a gap: prove it clean again. Switching a camera off and on never lifts a blur. */
export const recheck = (s: Safety): Safety => (s.phase === 'hidden' ? { ...s, clean: 0 } : { ...START, times: s.times });
