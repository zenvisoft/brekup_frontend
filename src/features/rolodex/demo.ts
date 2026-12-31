/**
 * Sample conversations, shown while developing when your own Rolodex is empty.
 * Nothing here reaches the server, and none of it is in the production build (see RolodexPage's `load`).
 */
import type { Meme } from '../call/memes/types';
import type { VaultItem } from '../vault/vaultStore';
import type { Drop, Friend } from './RolodexPage';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const PREFIX = 'demo-';
export const isDemo = (id: string) => id.startsWith(PREFIX);

const meme = (cat: Meme['cat'], top: string, bottom: string, ...look: Meme['look']): Meme => ({ cat, top, bottom, look });
const MEMES = {
  late: meme('desi', '“5 minutes away”', 'has not left the house', 0, 1, 'side', 'smirk', 'phone'),
  seen: meme('dating', 'Seen 9:42 PM', 'and I took that personally', 1, 4, 'dead', 'flat', 'phone'),
  fine: meme('chaos', 'Everything is', 'completely under control', 2, 3, 'wide', 'smile', 'fire'),
  monday: meme('work', 'Monday, 9:00 AM', 'the body is here. The soul is loading', 3, 6, 'dead', 'flat', 'ghost'),
  episode: meme('chaos', '“Just one episode”', 'sunrise', 4, 2, 'wide', 'wobble', 'coffee'),
  email: meme('work', 'One hour meeting', 'could have been a thumbs up', 6, 5, 'closed', 'frown', 'none'),
  ex: meme('dating', 'My ex viewed my story', 'I have won. Legally', 7, 1, 'sparkle', 'smirk', 'crown'),
  biryani: meme('desi', 'Diet starts tomorrow', 'today there is biryani', 1, 2, 'heart', 'tongue', 'none'),
};
const words = (m: Meme) => `${m.top} ${m.bottom}`;

/** What the meme button offers in a sample conversation. */
export const demoMemes = (): VaultItem[] =>
  Object.entries(MEMES).map(([key, m]) => ({ id: key, postId: key, text: words(m), meme: m, stolenAt: Date.now(), from: 'Brekup.com' }) as unknown as VaultItem);

type Line = [from: Drop['from'], hoursAgo: number, what: string | Meme];

export const demoFriends = (): Friend[] => {
  const now = Date.now();
  const person = (id: string, handle: string, vibe: string, language: string, seconds: number, debate: string, verdict: string, metDaysAgo: number, unread: number, memo: string, lines: Line[]): Friend => ({
    id: PREFIX + id, handle, vibe, language, seconds, debate, verdict, unread, memo,
    metAt: now - metDaysAgo * DAY,
    drops: lines.map(([from, hoursAgo, what], i) => ({
      id: `${PREFIX}${id}-${i}`, from, at: now - hoursAgo * HOUR,
      ...(typeof what === 'string' ? { kind: 'note' as const, text: what } : { kind: 'meme' as const, text: words(what), meme: what }),
    })),
  });
  return [
    person('soup', 'Midnight Debater', 'Casual chill', 'English', 180, 'Is cereal technically a cold soup?', 'You: Yes · Them: No', 3, 2, 'Has a slideshow for every argument', [
      ['me', 50, 'I stand by my soup verdict.'],
      ['them', 49.8, 'You would.'],
      ['them', 49.7, 'Milk is a drink, not a broth. I have slides.'],
      ['me', 27, MEMES.seen],
      ['them', 26, 'I was making the slides.'],
      ['me', 25.5, 'How many?'],
      ['them', 25.4, 'Fourteen. And a closing statement.'],
      ['them', 0.3, MEMES.late],
      ['them', 0.1, 'Fine. Cereal is soup. Tell no one.'],
    ]),
    person('plot', 'Plot Twist', 'Deep talk', 'Hindi', 164, 'Should you stay friends with an ex?', 'You: No · Them: No', 6, 1, '', [
      ['them', 30, 'We agreed too fast. Suspicious.'],
      ['me', 29, 'Two people with good judgement. Rare.'],
      ['them', 1.2, MEMES.ex],
    ]),
    person('awake', 'Someone Awake', 'Night owl', 'English', 172, 'Is texting “k” an act of war?', 'You: Yes · Them: Yes', 9, 0, 'Replies only after midnight', [
      ['them', 58, MEMES.episode],
      ['me', 53, 'Still team sunrise?'],
      ['them', 52.5, 'Team never slept.'],
      ['me', 52, 'k'],
    ]),
    person('chai', 'Chai Over Coffee', 'Casual chill', 'Hindi', 180, 'Does pineapple belong on pizza?', 'You: Yes · Them: No', 12, 0, '', [
      ['me', 100, MEMES.biryani],
      ['them', 98, 'Finally, something we agree on.'],
    ]),
    person('monday', 'Recovering Manager', 'Rant session', 'English', 141, 'Should Mondays be optional?', 'You: Yes · Them: Yes', 15, 0, 'Quit their job the week we met', [
      ['them', 148, MEMES.monday],
      ['me', 146, 'Did you at least send the email?'],
      ['them', 145, 'I sent a thumbs up. It covers everything.'],
    ]),
    person('quiet', 'Quiet Pineapple', 'Deep talk', 'English', 97, 'Is it fine to clap when the plane lands?', 'You: No · Them: Yes', 24, 0, '', []),
  ];
};

/** Stands in for the server in a sample conversation. */
export const demoHttp = {
  post: async <T,>(path: string, body?: unknown): Promise<T> => {
    const d = body as { kind?: Drop['kind']; text?: string; vaultId?: string } | undefined;
    if (!path.endsWith('/drops')) return {} as T;
    const m = d?.vaultId ? MEMES[d.vaultId as keyof typeof MEMES] : undefined;
    return { id: `${PREFIX}${crypto.randomUUID?.() ?? Math.random()}`, from: 'me', kind: m ? 'meme' : 'note', text: m ? words(m) : d?.text ?? '', meme: m, at: Date.now() } as T;
  },
  patch: async () => ({}),
  del: async () => ({}),
};
