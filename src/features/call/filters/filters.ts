/**
 * The funny filters: original drawings that sit on a face.
 * Each one draws in "face units": the middle between the eyes is 0,0, the eyes are at x ±0.5, and down is positive.
 * So a filter follows, grows and tilts with the face without doing any of that itself.
 */
export type FilterId = 'none' | 'shades' | 'puppy' | 'cat' | 'clown' | 'posh' | 'royal' | 'bugeyes' | 'bigmouth';

interface Face {
  /** Nose tip, mouth middle and chin, in face units. */
  nose: [number, number];
  mouth: [number, number];
  chin: number;
  /** Half the width of the face at the cheeks. */
  half: number;
  /** 0 closed, about 1 wide open. */
  open: number;
  /** Seconds since the filter was put on, and running time for idle motion. */
  age: number;
  time: number;
  /** Draws a bigger copy of a part of the face: middle, half size, and how much bigger. */
  zoom: (x: number, y: number, rx: number, ry: number, by: number) => void;
}
type Draw = (c: CanvasRenderingContext2D, f: Face) => void;

const TAU = Math.PI * 2;
const ellipse = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, turn = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fillStyle = fill;
  c.fill();
};
const shape = (c: CanvasRenderingContext2D, fill: string, path: () => void) => {
  c.beginPath();
  path();
  c.closePath();
  c.fillStyle = fill;
  c.fill();
};
/** Runs a drawing twice, mirrored, for ears and the like. */
const both = (c: CanvasRenderingContext2D, draw: (side: number) => void) => {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(side);
    c.restore();
  }
};
/** 0 to 1 with a little bounce past the end. */
const pop = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
};

const shades: Draw = (c, { age, time }) => {
  c.translate(0, -4 * (1 - pop(age / 0.7))); // they drop in
  c.lineJoin = 'round';
  both(c, () => {
    c.beginPath();
    c.moveTo(0.98, -0.2);
    c.lineTo(1.2, -0.12);
    c.lineWidth = 0.1;
    c.strokeStyle = '#0c0a0b';
    c.stroke();
    const lens = () => {
      c.moveTo(0.12, -0.27);
      c.lineTo(0.98, -0.32);
      c.quadraticCurveTo(1.06, -0.3, 1.02, -0.12);
      c.quadraticCurveTo(0.95, 0.36, 0.56, 0.36);
      c.quadraticCurveTo(0.16, 0.36, 0.1, -0.1);
    };
    const g = c.createLinearGradient(0, -0.3, 0, 0.4);
    g.addColorStop(0, '#1b1518');
    g.addColorStop(1, '#5a1a2b');
    shape(c, '#0c0a0b', lens);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 0.09;
    c.stroke();
  });
  shape(c, '#0c0a0b', () => c.rect(-0.16, -0.27, 0.32, 0.12));
  // A glint that travels across every few seconds.
  const x = ((time % 3.2) / 0.9) * 2.4 - 1.2;
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = 0.35;
  shape(c, '#fff', () => {
    if (Math.abs(x) > 0.85) return;
    c.moveTo(x - 0.06, 0.25);
    c.lineTo(x + 0.1, -0.24);
    c.lineTo(x + 0.2, -0.24);
    c.lineTo(x + 0.04, 0.25);
  });
};

const puppy: Draw = (c, { nose, mouth, half, open, time, age }) => {
  c.save();
  c.scale(1, pop(age / 0.5));
  both(c, (side) => {
    c.translate(half * 0.82, -1.02);
    c.rotate(0.28 + Math.sin(time * 2.2 + side) * 0.05 + open * 0.2);
    shape(c, '#7a4a2b', () => {
      c.moveTo(-0.35, -0.2);
      c.bezierCurveTo(0.1, -0.5, 0.75, -0.2, 0.72, 0.5);
      c.bezierCurveTo(0.7, 1.1, 0.25, 1.35, 0.06, 1);
      c.bezierCurveTo(-0.1, 0.6, -0.1, 0.2, -0.35, -0.2);
    });
    shape(c, '#a86f49', () => {
      c.moveTo(0.02, -0.02);
      c.bezierCurveTo(0.4, -0.05, 0.55, 0.3, 0.5, 0.6);
      c.bezierCurveTo(0.45, 0.95, 0.25, 1.02, 0.17, 0.8);
      c.bezierCurveTo(0.1, 0.5, 0.12, 0.25, 0.02, -0.02);
    });
  });
  c.restore();
  // The tongue comes out when you open your mouth.
  if (open > 0.12) {
    const long = Math.min(1, open * 1.6) * (0.85 + Math.sin(time * 9) * 0.05);
    const [x, y] = [mouth[0], mouth[1] + open * 0.12];
    shape(c, '#e5677c', () => {
      c.moveTo(x - 0.22, y);
      c.bezierCurveTo(x - 0.3, y + long * 0.9, x - 0.18, y + long, x, y + long);
      c.bezierCurveTo(x + 0.18, y + long, x + 0.3, y + long * 0.9, x + 0.22, y);
    });
    c.beginPath();
    c.moveTo(x, y + 0.08);
    c.lineTo(x, y + long * 0.72);
    c.lineWidth = 0.035;
    c.strokeStyle = '#b8455b';
    c.stroke();
  }
  const [x, y] = nose;
  ellipse(c, x, y + 0.06, 0.4, 0.27, '#f3e2d0');
  shape(c, '#1d1416', () => {
    c.moveTo(x - 0.25, y - 0.1);
    c.quadraticCurveTo(x, y - 0.24, x + 0.25, y - 0.1);
    c.quadraticCurveTo(x + 0.2, y + 0.12, x, y + 0.16);
    c.quadraticCurveTo(x - 0.2, y + 0.12, x - 0.25, y - 0.1);
  });
  ellipse(c, x - 0.08, y - 0.08, 0.07, 0.035, 'rgba(255,255,255,0.75)', -0.3);
  both(c, () => [0.2, 0.29, 0.25].forEach((dx, i) => ellipse(c, dx, y + 0.1 + i * 0.05 * (i === 1 ? 0.4 : 1.4), 0.018, 0.018, '#5b3a2a')));
};

const cat: Draw = (c, { nose, half, time, age }) => {
  c.save();
  c.scale(1, pop(age / 0.5));
  both(c, (side) => {
    c.translate(half * 0.7, -1.05);
    c.rotate(0.22 + (Math.sin(time * 1.7 + side * 2) > 0.93 ? 0.12 : 0)); // a twitch now and then
    shape(c, '#2a2226', () => {
      c.moveTo(-0.42, 0.18);
      c.quadraticCurveTo(-0.28, -0.6, 0.02, -0.92);
      c.quadraticCurveTo(0.36, -0.5, 0.42, 0.22);
    });
    shape(c, '#e39aa8', () => {
      c.moveTo(-0.22, 0.12);
      c.quadraticCurveTo(-0.14, -0.38, 0.03, -0.62);
      c.quadraticCurveTo(0.22, -0.32, 0.25, 0.14);
    });
  });
  c.restore();
  const [x, y] = nose;
  shape(c, '#e2788d', () => {
    c.moveTo(x - 0.15, y - 0.08);
    c.quadraticCurveTo(x, y - 0.15, x + 0.15, y - 0.08);
    c.quadraticCurveTo(x + 0.08, y + 0.08, x, y + 0.11);
    c.quadraticCurveTo(x - 0.08, y + 0.08, x - 0.15, y - 0.08);
  });
  c.lineWidth = 0.032;
  c.lineCap = 'round';
  c.strokeStyle = '#f6f0e8';
  c.shadowColor = 'rgba(0,0,0,0.55)';
  c.shadowBlur = 4;
  both(c, (side) =>
    [-0.16, 0, 0.16].forEach((a, i) => {
      const sway = Math.sin(time * 3 + i + side) * 0.03;
      c.beginPath();
      c.moveTo(0.34, y + 0.1 + a * 0.6);
      c.quadraticCurveTo(0.75, y + 0.02 + a + sway, 1.2, y + a * 1.7 + sway);
      c.stroke();
    }),
  );
};

const clown: Draw = (c, { nose, mouth, half, open, time, age }) => {
  const grow = pop(age / 0.6);
  const colours = ['#ff5d6c', '#ffb23e', '#ffe14d', '#57d38c', '#4fb3ff', '#b07cff'];
  // Curls from ear to ear, leaving the middle of the head free.
  both(c, (side) => {
    for (let i = 0; i < 11; i++) {
      const a = 0.15 + (i / 10) * 1.05;
      const r = half * 1.12 + (i % 2) * 0.24;
      const wobble = Math.sin(time * 5 + i * 1.3 + side) * 0.03;
      ellipse(c, Math.cos(a) * r * 1.02, -0.12 - Math.sin(a) * r * 1.02 + wobble, 0.36 * grow, 0.36 * grow, colours[(i + (side > 0 ? 0 : 3)) % colours.length]);
    }
    ellipse(c, half * 0.62, mouth[1] - 0.32, 0.22, 0.2, 'rgba(255,93,108,0.55)');
  });
  c.beginPath();
  c.ellipse(mouth[0], mouth[1] + open * 0.1, 0.62, 0.26 + open * 0.3, 0, 0, TAU);
  c.lineWidth = 0.12;
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.stroke();
  const [x, y] = nose;
  const beat = 0.3 * grow * (1 + Math.sin(time * 4) * 0.04);
  const g = c.createRadialGradient(x - 0.1, y - 0.12, 0.03, x, y, beat);
  g.addColorStop(0, '#ff9a9a');
  g.addColorStop(0.35, '#f0293e');
  g.addColorStop(1, '#a30f22');
  c.beginPath();
  c.arc(x, y, beat, 0, TAU);
  c.fillStyle = g;
  c.fill();
};

const posh: Draw = (c, { nose, mouth, open, time, age }) => {
  c.save();
  c.translate(0, -3.5 * (1 - pop(age / 0.7)));
  c.rotate(Math.sin(time * 1.5) * 0.02 - 0.06);
  // Top hat
  const felt = c.createLinearGradient(-0.9, 0, 0.9, 0);
  felt.addColorStop(0, '#120d10');
  felt.addColorStop(0.35, '#3a2e34');
  felt.addColorStop(1, '#120d10');
  shape(c, '#120d10', () => {
    c.moveTo(-0.82, -1.2);
    c.lineTo(-0.92, -2.55);
    c.quadraticCurveTo(0, -2.72, 0.92, -2.55);
    c.lineTo(0.82, -1.2);
  });
  c.fillStyle = felt;
  c.fill();
  shape(c, '#8e1b32', () => c.rect(-0.85, -1.5, 1.7, 0.26));
  ellipse(c, 0, -1.18, 1.35, 0.2, '#1c1418');
  c.restore();
  // Monocle on the right eye, with its chain
  c.beginPath();
  c.arc(0.5, 0.02, 0.36, 0, TAU);
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fill();
  c.lineWidth = 0.065;
  c.strokeStyle = '#d9b36c';
  c.stroke();
  c.beginPath();
  c.moveTo(0.85, 0.1);
  c.bezierCurveTo(1.05, 0.6, 0.95 + Math.sin(time * 2) * 0.06, 1.2, 1.1, 1.7);
  c.lineWidth = 0.028;
  c.stroke();
  // Moustache: lifts when you talk
  const y = (nose[1] + mouth[1]) / 2 + 0.02 - open * 0.08;
  both(c, () => {
    c.translate(0, y);
    c.rotate(-open * 0.25 + Math.sin(time * 3) * 0.02);
    shape(c, '#2b1c17', () => {
      c.moveTo(0, -0.06);
      c.bezierCurveTo(0.25, -0.2, 0.5, 0.02, 0.68, -0.02);
      c.bezierCurveTo(0.84, -0.06, 0.88, -0.22, 0.76, -0.27);
      c.bezierCurveTo(1.02, -0.32, 1.06, 0.06, 0.78, 0.15);
      c.bezierCurveTo(0.45, 0.25, 0.15, 0.2, 0, 0.09);
    });
  });
};

const royal: Draw = (c, { time, age, half }) => {
  c.translate(0, -3 * (1 - pop(age / 0.7)));
  c.rotate(Math.sin(time * 1.4) * 0.03);
  const w = half * 0.82;
  const gold = c.createLinearGradient(-w, 0, w, 0);
  ['#a9772c', '#f6d98a', '#d2a04a', '#fff0b8', '#b17f31'].forEach((col, i) => gold.addColorStop(i / 4, col));
  shape(c, '#c99b48', () => {
    c.moveTo(-w, -0.98);
    c.lineTo(-w * 1.14, -1.95);
    c.lineTo(-w * 0.55, -1.5);
    c.lineTo(0, -2.25);
    c.lineTo(w * 0.55, -1.5);
    c.lineTo(w * 1.14, -1.95);
    c.lineTo(w, -0.98);
    c.quadraticCurveTo(0, -0.78, -w, -0.98);
  });
  c.fillStyle = gold;
  c.fill();
  c.lineWidth = 0.04;
  c.strokeStyle = '#7d5419';
  c.stroke();
  [[-w * 1.14, -1.97], [0, -2.27], [w * 1.14, -1.97]].forEach(([x, y]) => ellipse(c, x, y, 0.1, 0.1, '#fff3cf'));
  ellipse(c, 0, -1.28, 0.15, 0.2, '#b3203f');
  ellipse(c, -0.04, -1.35, 0.04, 0.06, 'rgba(255,255,255,0.7)');
  both(c, () => ellipse(c, w * 0.6, -1.18, 0.1, 0.12, '#2f7a6d'));
  // Sparkles that come and go
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.7 + i * 0.37) % 1;
    const size = Math.sin(t * Math.PI) * 0.16;
    const [x, y] = [Math.sin(i * 2.4) * w * 1.5, -1.5 + Math.cos(i * 1.7) * 0.75];
    shape(c, '#fff6d8', () => {
      for (let p = 0; p < 8; p++) {
        const r = p % 2 ? size * 0.22 : size;
        c.lineTo(x + Math.cos((p * TAU) / 8) * r, y + Math.sin((p * TAU) / 8) * r);
      }
    });
  }
};

const bugeyes: Draw = (_c, { zoom, time, age }) => {
  const by = 1 + 1.15 * pop(age / 0.6) + Math.sin(time * 3) * 0.06;
  zoom(-0.5, 0, 0.29, 0.25, by);
  zoom(0.5, 0, 0.29, 0.25, by);
};
const bigmouth: Draw = (_c, { zoom, mouth, open, time, age }) =>
  zoom(mouth[0], mouth[1], 0.62, 0.38 + open * 0.25, 1 + 0.85 * pop(age / 0.6) + Math.sin(time * 4) * 0.04);

export const FILTERS: { id: FilterId; label: string; draw?: Draw }[] = [
  { id: 'none', label: 'None' },
  { id: 'shades', label: 'Too cool', draw: shades },
  { id: 'puppy', label: 'Good dog', draw: puppy },
  { id: 'cat', label: 'Judgy cat', draw: cat },
  { id: 'bugeyes', label: 'Bug eyes', draw: bugeyes },
  { id: 'bigmouth', label: 'Big mouth', draw: bigmouth },
  { id: 'clown', label: 'Clown', draw: clown },
  { id: 'posh', label: 'Very posh', draw: posh },
  { id: 'royal', label: 'Royalty', draw: royal },
];

/** Scratch canvas for the zoomed parts, with soft edges. */
let scratch: HTMLCanvasElement | null = null;

/**
 * Draws a filter on `c` over the picture `source` that is already there. Both are `w`×`h`.
 * `p`: the 68 points, x and y pairs from 0 to 1.
 */
export const drawFilter = (c: CanvasRenderingContext2D, id: FilterId, source: CanvasImageSource, w: number, h: number, p: ArrayLike<number>, time: number, age: number) => {
  const draw = FILTERS.find((f) => f.id === id)?.draw;
  if (!draw) return;
  const at = (i: number): [number, number] => [p[i * 2] * w, p[i * 2 + 1] * h];
  const mid = (from: number, to: number): [number, number] => {
    let [x, y] = [0, 0];
    for (let i = from; i <= to; i++) ((x += at(i)[0]), (y += at(i)[1]));
    return [x / (to - from + 1), y / (to - from + 1)];
  };
  const [l, r] = [mid(36, 41), mid(42, 47)];
  const [ox, oy] = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
  const [cos, sin] = [r[0] - l[0], r[1] - l[1]]; // also the scale: one face unit is the distance between the eyes
  const unit = Math.hypot(cos, sin);
  if (unit < 4) return;
  const local = ([x, y]: [number, number]): [number, number] => {
    const [dx, dy] = [x - ox, y - oy];
    return [(dx * cos + dy * sin) / unit ** 2, (dy * cos - dx * sin) / unit ** 2];
  };
  const half = Math.min(1.35, Math.max(0.95, Math.hypot(at(16)[0] - at(0)[0], at(16)[1] - at(0)[1]) / unit / 2));

  const zoom: Face['zoom'] = (x, y, rx, ry, by) => {
    scratch ??= document.createElement('canvas');
    const size = Math.max(8, Math.ceil(2 * rx * unit));
    const tall = Math.max(8, Math.ceil(2 * ry * unit));
    scratch.width = size;
    scratch.height = tall;
    const s = scratch.getContext('2d')!;
    // The part of the picture, turned upright.
    s.translate(size / 2, tall / 2);
    s.rotate(-Math.atan2(sin, cos));
    s.translate(-(ox + x * cos - y * sin), -(oy + x * sin + y * cos));
    s.drawImage(source, 0, 0, w, h);
    s.resetTransform();
    s.globalCompositeOperation = 'destination-in';
    s.scale(size / 2, tall / 2);
    const g = s.createRadialGradient(1, 1, 0.62, 1, 1, 1);
    g.addColorStop(0, '#000');
    g.addColorStop(1, 'transparent');
    s.fillStyle = g;
    s.fillRect(0, 0, 2, 2);
    c.drawImage(scratch, x - rx * by, y - ry * by, 2 * rx * by, 2 * ry * by);
  };

  c.save();
  c.transform(cos, sin, -sin, cos, ox, oy);
  draw(c, {
    nose: local(at(30)),
    mouth: local(mid(48, 67)),
    chin: local(at(8))[1],
    half,
    open: Math.min(1, Math.max(0, (local(at(66))[1] - local(at(62))[1]) * 2.2 - 0.06)),
    age,
    time,
    zoom,
  });
  c.restore();
};
