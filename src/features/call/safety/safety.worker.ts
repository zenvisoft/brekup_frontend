/** Runs the safety models away from the page, so the call stays smooth. Pictures are checked and forgotten. */
import * as tf from '@tensorflow/tfjs-core';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import wasm from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm.wasm?url';
import wasmSimd from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-simd.wasm?url';
import wasmThreaded from '@tensorflow/tfjs-backend-wasm/dist/tfjs-backend-wasm-threaded-simd.wasm?url';
import { MobileNetV2MidModel } from 'nsfwjs/models/mobilenet_v2_mid';
import faceUrl from './face/tiny-face.bin?url';
import { Frame, loadModel } from './model';

const post = (message: unknown) => (self as unknown as { postMessage: (m: unknown) => void }).postMessage(message);

const start = async () => {
  setWasmPaths({ 'tfjs-backend-wasm.wasm': wasm, 'tfjs-backend-wasm-simd.wasm': wasmSimd, 'tfjs-backend-wasm-threaded-simd.wasm': wasmThreaded });
  if (!(await tf.setBackend('wasm'))) throw new Error('WebAssembly is not available');
  const res = await fetch(faceUrl);
  if (!res.ok) throw new Error(`Face model: ${res.status}`);
  return loadModel(MobileNetV2MidModel, await res.arrayBuffer());
};

const model = start();
model.then(
  () => post({ type: 'ready' }),
  (e) => post({ type: 'failed', error: String(e) }),
);

self.onmessage = async ({ data }: MessageEvent<{ id: number; frame: Frame; turn: number | null }>) => {
  try {
    post({ type: 'scan', id: data.id, scan: await (await model).scan(data.frame, data.turn) });
  } catch (e) {
    post({ type: 'failed', error: String(e) });
  }
};
