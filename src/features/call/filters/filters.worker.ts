/** Follows your face for the filters, away from the page so the call stays smooth. Pictures are looked at and forgotten. */
import * as tf from '@tensorflow/tfjs-core';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import wasm from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url';
import wasmSimd from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url';
import wasmThreaded from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-threaded-simd.wasm?url';
import faceUrl from '../safety/face/tiny-face.bin?url';
import landmarksUrl from '../safety/face/landmarks.bin?url';
import { Frame, loadTracker } from './tracker';

const post = (message: unknown) => (self as unknown as { postMessage: (m: unknown) => void }).postMessage(message);
const bytes = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.arrayBuffer();
};

const tracker = (async () => {
  setWasmPaths({ 'tfjs-backend-wasm.wasm': wasm, 'tfjs-backend-wasm-simd.wasm': wasmSimd, 'tfjs-backend-wasm-threaded-simd.wasm': wasmThreaded });
  if (!(await tf.setBackend('wasm'))) throw new Error('WebAssembly is not available');
  const track = loadTracker(await bytes(faceUrl), await bytes(landmarksUrl));
  await track({ data: new Uint8Array(64 * 64 * 4), width: 64, height: 64 }); // the first run is the slow one
  return track;
})();
tracker.then(
  () => post({ type: 'ready' }),
  (e) => post({ type: 'failed', error: String(e) }),
);

self.onmessage = async ({ data }: MessageEvent<Frame>) => {
  try {
    post({ type: 'points', points: await (await tracker)(data) });
  } catch (e) {
    post({ type: 'failed', error: String(e) });
  }
};
