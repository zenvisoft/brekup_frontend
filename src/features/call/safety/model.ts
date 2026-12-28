/**
 * The two small image models behind the nudity blur, running on this device:
 *  - NSFWJS (MobileNet V2 Mid) scores a picture as drawing, hentai, neutral, porn or sexy.
 *  - Tiny Face Detector says how sure it is that a face is in the picture.
 * No picture is stored or sent anywhere.
 */
import * as tf from '@tensorflow/tfjs-core';
import { GraphModel, loadGraphModel } from '@tensorflow/tfjs-converter';
import faceSpecs from './face/tiny-face.json';
import { detectorOutput, Weights } from './face/net';
import type { Scan } from './policy';

export interface Frame {
  data: Uint8Array;
  width: number;
  height: number;
}

type Box = [top: number, left: number, bottom: number, right: number]; // 0 to 1

const SIZE = 224;

/** Squares along the longer side (middle, end, start), to look closer than the whole picture allows. */
const closeUps = (width: number, height: number): Box[] => {
  const w = Math.min(width, height) / width;
  const h = Math.min(width, height) / height;
  return [0.5, 1, 0].map((at) => [at * (1 - h), at * (1 - w), at * (1 - h) + h, at * (1 - w) + w]);
};

interface ModelDefinition {
  modelJson: () => Promise<{ default: any }>;
  weightBundles: Array<() => Promise<{ default: string }>>;
}

const fromBase64 = (text: string) => {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const loadNudity = async (def: ModelDefinition): Promise<GraphModel> => {
  const [json, ...parts] = await Promise.all([def.modelJson(), ...def.weightBundles.map((b) => b())]);
  const bytes = (parts as Array<{ default: string }>).map((p) => fromBase64(p.default));
  const weightData = new Uint8Array(bytes.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of bytes) {
    weightData.set(b, at);
    at += b.length;
  }
  const { modelTopology, format, weightsManifest } = json.default;
  return loadGraphModel(
    tf.io.fromMemory({ modelTopology, format, weightSpecs: weightsManifest.flatMap((g: { weights: unknown[] }) => g.weights), weightData: weightData.buffer }),
  );
};

/** Highest face score in the picture, 0 to 1. */
const faceScore = (w: Weights, picture: tf.Tensor3D): tf.Tensor1D =>
  tf.tidy(() => tf.reshape(tf.sigmoid(tf.max(tf.slice(detectorOutput(w, picture), [0, 4], [-1, 1]))), [1]));

export interface SafetyModel {
  /** `turn` picks which close-up is checked this time; null skips it (slow devices). */
  scan: (frame: Frame, turn: number | null) => Promise<Scan>;
}

export const loadModel = async (nudity: ModelDefinition, faceWeights: ArrayBuffer): Promise<SafetyModel> => {
  const net = await loadNudity(nudity);
  const face = tf.io.decodeWeights(faceWeights, faceSpecs as unknown as tf.io.WeightsManifestEntry[]);

  const scan: SafetyModel['scan'] = async (frame, turn) => {
    // The whole picture, the same mirrored (left and right swapped), and one close-up.
    const boxes: Box[] = [[0, 0, 1, 1], [0, 1, 1, 0]];
    if (turn !== null) boxes.push(closeUps(frame.width, frame.height)[turn % 3]);
    const [scores, faces] = tf.tidy(() => {
      const rgba = tf.tensor3d(frame.data, [frame.height, frame.width, 4], 'int32');
      const picture = tf.cast(tf.slice(rgba, [0, 0, 0], [-1, -1, 3]), 'float32');
      const batch = tf.image.cropAndResize(tf.expandDims(picture, 0) as tf.Tensor4D, tf.tensor2d(boxes), tf.zeros([boxes.length], 'int32') as tf.Tensor1D, [SIZE, SIZE]);
      return [net.predict(tf.div(batch, 255)) as tf.Tensor, faceScore(face, picture)];
    });
    try {
      const s = await scores.data();
      const f = await faces.data();
      if (s.length !== boxes.length * 5 || !s.every(Number.isFinite)) throw new Error('The safety model gave no usable answer');
      // Classes in order: drawing, hentai, neutral, porn, sexy.
      const view = (i: number) => ({ explicit: s[i * 5 + 1] + s[i * 5 + 3], sexy: s[i * 5 + 4] });
      return { views: [view(0), view(1)], close: turn === null ? null : view(2), face: f[0] };
    } finally {
      scores.dispose();
      faces.dispose();
    }
  };

  // The first run is the slow one (setting up); do it before anyone is on screen.
  await scan({ data: new Uint8Array(64 * 64 * 4), width: 64, height: 64 }, 0);
  return { scan };
};
