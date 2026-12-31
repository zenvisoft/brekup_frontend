import React from 'react';

const EASE = 'cubic-bezier(0.22,1,0.36,1)';

/**
 * A switch of two or three options: labels side by side with a champagne hairline that slides under the active one.
 * `size="lg"` for the main tabs, `md` for the phone call's single row, `sm` for the game picker and the Memes views.
 */
export function HairlineTabs<T extends string>({
  items,
  value,
  onChange,
  label,
  idPrefix,
  size = 'lg',
  badge,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  idPrefix?: string;
  size?: 'lg' | 'md' | 'sm';
  /** Optional count after an item's label. */
  badge?: Partial<Record<T, React.ReactNode>>;
}) {
  const idx = Math.max(0, items.findIndex((i) => i.id === value));
  return (
    <div role="tablist" aria-label={label} className={`relative grid border-b ${size === 'sm' ? 'border-lux-line-soft' : 'border-lux-line'}`} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      <span
        aria-hidden="true"
        className="absolute -bottom-px left-0 h-px bg-lux-champagne transition-transform duration-500"
        style={{ width: `${100 / items.length}%`, transitionTimingFunction: EASE, transform: `translateX(${idx * 100}%)` }}
      />
      {items.map(({ id, label: l }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-${id}` : undefined}
            aria-selected={on}
            aria-controls={idPrefix ? `${idPrefix}panel-${id}` : undefined}
            onClick={() => onChange(id)}
            className={`flex items-center justify-center gap-2 font-lux-label transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-lux-champagne ${
              size === 'lg' ? 'h-12 text-[13px]' : size === 'md' ? 'h-10 text-[12px]' : 'h-9 text-[11px]'
            } ${on ? 'text-lux-champagne' : 'text-lux-taupe hover:text-lux-ivory'}`}
          >
            {l}
            {badge?.[id]}
          </button>
        );
      })}
    </div>
  );
}
