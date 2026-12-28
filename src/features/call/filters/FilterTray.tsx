/** The strip of funny filters. Each button shows the filter on a little cartoon face. */
import React, { useEffect, useRef } from 'react';
import { Loader2, X } from 'lucide-react';
import { drawFilter, FilterId, FILTERS } from './filters';
import type { FilterStatus } from './filterTrack';

const SIZE = 128;

/** A simple face, and the points a filter needs to sit on it. */
const cartoon = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#2b0e14';
  c.fillRect(0, 0, SIZE, SIZE);
  const oval = (x: number, y: number, rx: number, ry: number, fill: string) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  };
  oval(64, 128, 46, 26, '#8e1b32');
  oval(64, 78, 31, 37, '#e8bd95');
  oval(52, 73, 4, 5, '#2a1a1e');
  oval(76, 73, 4, 5, '#2a1a1e');
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.strokeStyle = '#a5563f';
  c.beginPath();
  c.moveTo(54, 98);
  c.quadraticCurveTo(64, 106, 74, 98);
  c.stroke();
};
const POINTS = (() => {
  const p = new Float32Array(136);
  const put = (from: number, to: number, x: number, y: number) => {
    for (let i = from; i <= to; i++) [p[i * 2], p[i * 2 + 1]] = [x / SIZE, y / SIZE];
  };
  put(0, 7, 34, 76);
  put(8, 8, 64, 115);
  put(9, 16, 94, 76);
  put(27, 35, 64, 86);
  put(36, 41, 52, 73);
  put(42, 47, 76, 73);
  put(48, 67, 64, 100);
  return p;
})();

const Thumb: React.FC<{ id: FilterId }> = ({ id }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    const plain = document.createElement('canvas');
    plain.width = plain.height = SIZE;
    cartoon(plain.getContext('2d')!);
    c.drawImage(plain, 0, 0);
    drawFilter(c, id, plain, SIZE, SIZE, POINTS, 0.35, 5);
  }, [id]);
  return <canvas ref={ref} width={SIZE} height={SIZE} className="h-full w-full" />;
};

export const FilterTray: React.FC<{
  value: FilterId;
  status: FilterStatus | null;
  onChange: (id: FilterId) => void;
  onClose: () => void;
  /** They only see a blur for now. */
  hiddenFromThem: boolean;
}> = ({ value, status, onChange, onClose, hiddenFromThem }) => {
  const note =
    status === 'failed'
      ? 'Filters don’t work on this device.'
      : value === 'none'
        ? hiddenFromThem
          ? 'Pick one now. They’ll see it when you reveal your face.'
          : 'They see it too.'
        : status === 'loading'
          ? 'Getting it ready…'
          : status === 'looking'
            ? 'Can’t find your face. Look at the camera.'
            : hiddenFromThem
              ? 'They’ll see it when you reveal your face.'
              : 'They see it too.';
  return (
    <section aria-label="Funny filters" className="lux-rise border border-lux-line bg-[color-mix(in_srgb,var(--lux-onyx)_86%,transparent)] py-2.5 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 pl-3.5 pr-1.5">
        <p role="status" className="flex min-w-0 items-center gap-2 text-[13px] text-lux-ivory">
          {value !== 'none' && status === 'loading' && <Loader2 size={14} className="shrink-0 animate-spin text-lux-champagne" />}
          <span className="truncate">{note}</span>
        </p>
        <button type="button" onClick={onClose} aria-label="Close filters" className="grid h-9 w-9 shrink-0 place-items-center text-lux-taupe transition-colors hover:text-lux-ivory">
          <X size={17} strokeWidth={1.5} />
        </button>
      </div>
      <div role="radiogroup" aria-label="Filter" className="flex gap-2 overflow-x-auto px-3 pb-0.5 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={value === f.id}
            onClick={(e) => {
              onChange(f.id);
              e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }}
            className="group flex w-[62px] shrink-0 flex-col items-center gap-1.5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-lux-champagne"
          >
            <span className={`block h-14 w-14 overflow-hidden rounded-full border-2 transition-[transform,border-color] duration-300 group-hover:scale-105 group-active:scale-90 ${value === f.id ? 'scale-105 border-lux-champagne' : 'border-lux-line-soft'}`}>
              <Thumb id={f.id} />
            </span>
            <span className={`whitespace-nowrap text-[11px] ${value === f.id ? 'text-lux-champagne' : 'text-lux-taupe'}`}>{f.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
