/** Finds the biggest face in a picture and the 68 points on it. Runs in filters.worker.ts. */
import * as tf from '@tensorflow/tfjs-core';
import detectorSpecs from '../safety/face/tiny-face.json';
import landmarkSpecs from '../safety/face/landmarks.json';
import { ANCHORS, CELLS, detectorOutput, landmarkOutput } from '../safety/face/net';

export interface Frame {
  data: Uint8Array;
  width: number;
  height: number;
}
/** x, y pairs from 0 to 1 of the picture; 68 points in the usual order (jaw, brows, nose, eyes, mouth). */
export type Points = Float32Array;

const MIN_SCORE = 0.35;
const sigmoid = (n: number) => 1 / (1 + Math.exp(-n));

/** How much the eyes lean in the cut-out, or null when these points don't look like a face. */
const lean = (p: ArrayLike<number>) => {
  const mid = (from: number, to: number) => {
    let [x, y] = [0, 0];
    for (let i = from; i <= to; i++) ((x += p[i * 2]), (y += p[i * 2 + 1]));
    const n = to - from + 1;
    return [x / n, y / n];
  };
  const [l, r, mouth] = [mid(36, 41), mid(42, 47), mid(48, 67)];
  const [dx, dy] = [r[0] - l[0], r[1] - l[1]];
  const eyes = Math.hypot(dx, dy);
  if (eyes < 0.16 || eyes > 0.75 || dx <= 0) return null;
  // The mouth sits below the eyes, seen along the tilt.
  const [mx, my] = [mouth[0] - (l[0] + r[0]) / 2, mouth[1] - (l[1] + r[1]) / 2];
  const down = (my * dx - mx * dy) / eyes;
  const aside = Math.abs(mx * dx + my * dy) / eyes;
  if (down < eyes * 0.45 || down > eyes * 2.6 || aside > eyes * 0.9) return null;
  return Math.atan2(dy, dx);
};

export const loadTracker = (detector: ArrayBuffer, landmarks: ArrayBuffer) => {
  const specs = (s: unknown) => s as tf.io.WeightsManifestEntry[];
  const find = tf.io.decodeWeights(detector, specs(detectorSpecs));
  const place = tf.io.decodeWeights(landmarks, specs(landmarkSpecs));

  let tilt = 0; // of the head, in radians, from the picture before

  return async ({ data, width, height }: Frame): Promise<Points | null> => {
    const picture = tf.tidy(() => tf.cast(tf.slice(tf.tensor3d(data, [height, width, 4], 'int32'), [0, 0, 0], [-1, -1, 3]), 'float32'));
    try {
      const out = detectorOutput(find, picture);
      const rows = await out.data();
      out.dispose();

      const side = Math.max(width, height);
      let best: { x: number; y: number; size: number; rank: number } | null = null;
      for (let i = 0; i < rows.length / 5; i++) {
        const score = sigmoid(rows[i * 5 + 4]);
        if (score < MIN_SCORE) continue;
        const cell = Math.floor(i / ANCHORS.length);
        const anchor = ANCHORS[i % ANCHORS.length];
        const w = (Math.exp(rows[i * 5 + 2]) * anchor[0] * side) / CELLS;
        const h = (Math.exp(rows[i * 5 + 3]) * anchor[1] * side) / CELLS;
        const rank = score * w * h; // sure and big
        if (best && best.rank >= rank) continue;
        best = {
          x: (((cell % CELLS) + sigmoid(rows[i * 5])) * side) / CELLS,
          y: ((Math.floor(cell / CELLS) + sigmoid(rows[i * 5 + 1])) * side) / CELLS,
          size: Math.max(w, h),
          rank,
        };
      }
      if (!best) return null;

      // Look at the face upright: turn the cut-out by the tilt seen last time, and once more if that was off.
      const { x, y, size } = best;
      for (const angle of [tilt, null]) {
        const turn = angle ?? tilt;
        const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
        const k = size / 112;
        const [ax, ay] = [x - (cos * 56 - sin * 56) * k, y - (sin * 56 + cos * 56) * k];
        const points = tf.tidy(() => {
          const map = tf.tensor2d([[cos * k, -sin * k, ax, sin * k, cos * k, ay, 0, 0]]);
          return landmarkOutput(place, tf.image.transform(tf.expandDims(picture, 0) as tf.Tensor4D, map, 'bilinear', 'constant', 0, [112, 112]));
        });
        const p = await points.data();
        points.dispose();
        const off = lean(p);
        if (off === null) {
          if (tilt === 0) return null;
          tilt = 0; // try once more, upright
          continue;
        }
        tilt = Math.max(-1.2, Math.min(1.2, turn + off));
        if (angle !== null && Math.abs(off) > 0.22) continue;
        const result = new Float32Array(136);
        for (let i = 0; i < 136; i += 2) {
          const [px, py] = [p[i] * 112 * k, p[i + 1] * 112 * k];
          result[i] = (ax + cos * px - sin * py) / width;
          result[i + 1] = (ay + sin * px + cos * py) / height;
        }
        return result;
      }
      return null;
    } finally {
      picture.dispose();
    }
  };
};
