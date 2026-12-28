/**
 * Two small face networks (weights and layers from @vladmandic/face-api, see LICENSE.txt):
 *  - the detector finds faces, used by the safety check and the filters;
 *  - the landmark net places 68 points on one face, used by the filters.
 */
import * as tf from '@tensorflow/tfjs-core';

export type Weights = Record<string, tf.Tensor>;

export const DETECT_SIZE = 224; // a multiple of 32
export const CELLS = DETECT_SIZE / 32;
export const ANCHORS = [[1.603231, 2.094468], [6.041143, 7.080126], [2.882459, 3.518061], [4.266906, 5.178857], [9.041765, 10.66308]];

const leaky = (x: tf.Tensor4D) => tf.leakyRelu(x, 0.1) as tf.Tensor4D;

/** One row per cell and anchor: x, y, width, height, score (raw). The picture is padded to a square at the right and bottom. */
export const detectorOutput = (w: Weights, picture: tf.Tensor3D): tf.Tensor2D =>
  tf.tidy(() => {
    const [h, wd] = picture.shape;
    const side = Math.max(h, wd);
    const square = tf.pad(picture, [[0, side - h], [0, side - wd], [0, 0]]);
    const small = tf.image.resizeBilinear(square, [DETECT_SIZE, DETECT_SIZE]);
    let x = tf.expandDims(tf.div(tf.sub(small, tf.tensor1d([117.001, 114.697, 97.404])), 255), 0) as tf.Tensor4D;
    const pad = (t: tf.Tensor4D) => tf.pad(t, [[0, 0], [1, 1], [1, 1], [0, 0]]);
    x = leaky(tf.add(tf.conv2d(pad(x), w['conv0/filters'] as tf.Tensor4D, 1, 'valid'), w['conv0/bias']));
    for (let i = 1; i <= 5; i++) {
      x = tf.maxPool(x, 2, 2, 'same');
      x = leaky(tf.add(tf.separableConv2d(pad(x), w[`conv${i}/depthwise_filter`] as tf.Tensor4D, w[`conv${i}/pointwise_filter`] as tf.Tensor4D, 1, 'valid'), w[`conv${i}/bias`]));
    }
    x = tf.maxPool(x, 2, 1, 'same');
    x = tf.add(tf.conv2d(x, w['conv8/filters'] as tf.Tensor4D, 1, 'valid'), w['conv8/bias']);
    return tf.reshape(x, [-1, 5]);
  });

/** 68 points as x, y pairs from 0 to 1 inside the given 112×112 face picture (values 0 to 255). */
export const landmarkOutput = (w: Weights, face: tf.Tensor4D): tf.Tensor1D =>
  tf.tidy(() => {
    let x = tf.div(tf.sub(face, tf.tensor1d([122.782, 117.001, 104.298])), 255) as tf.Tensor4D;
    const conv = (t: tf.Tensor4D, name: string, stride: number) =>
      tf.add(
        name === 'dense0/conv0'
          ? tf.conv2d(t, w[`${name}/filters`] as tf.Tensor4D, stride, 'same')
          : tf.separableConv2d(t, w[`${name}/depthwise_filter`] as tf.Tensor4D, w[`${name}/pointwise_filter`] as tf.Tensor4D, stride, 'same'),
        w[`${name}/bias`],
      ) as tf.Tensor4D;
    for (let d = 0; d < 4; d++) {
      // Each step sees the sum of everything before it in this block.
      let sum = tf.relu(conv(x, `dense${d}/conv0`, 2)) as tf.Tensor4D;
      let raw = sum;
      for (let c = 1; c < 4; c++) {
        raw = tf.add(raw, conv(sum, `dense${d}/conv${c}`, 1)) as tf.Tensor4D;
        sum = tf.relu(raw) as tf.Tensor4D;
      }
      x = sum;
    }
    x = tf.avgPool(x, 7, 2, 'valid');
    return tf.reshape(tf.add(tf.matMul(tf.reshape(x, [1, -1]) as tf.Tensor2D, w['fc/weights'] as tf.Tensor2D), w['fc/bias']), [-1]);
  });
