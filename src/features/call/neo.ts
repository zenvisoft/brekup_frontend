/**
 * Neobrutalist look shared by the Playground's cards (Feed posts, This or that): flat fills,
 * thick ink outlines and hard offset shadows that grow on hover and squash flat when pressed.
 * Rendered once by Playground; set `--pop` on a `.brk-neo` card to colour its shadow.
 */

/** Hard-shadow colours cards take turns with. */
export const POP = ['var(--brk-cherry-500)', 'var(--brk-cobalt-400)'];

export const NEO_CSS = `
  .brk-neo { box-shadow: 6px 6px 0 0 var(--pop); transition: transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease, opacity 200ms ease }
  .brk-neo:hover:not(:disabled) { transform: translate(-2px, -2px); box-shadow: 8px 8px 0 0 var(--pop) }
  .brk-neo-press:active:not(:disabled) { transform: translate(4px, 4px); box-shadow: 2px 2px 0 0 var(--pop) }
  .brk-neo[aria-pressed="true"] { transform: translate(4px, 4px); box-shadow: 2px 2px 0 0 var(--pop) }
  .brk-neo-btn { box-shadow: 3px 3px 0 0 var(--brk-bg-ink); transition: transform 100ms ease, box-shadow 100ms ease }
  .brk-neo-btn:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 0 var(--brk-bg-ink) }
  .brk-neo-btn:active { transform: translate(3px, 3px); box-shadow: 0 0 0 0 var(--brk-bg-ink) }
  @media (prefers-reduced-motion: reduce) { .brk-neo, .brk-neo-btn { transition: none } }
`;
