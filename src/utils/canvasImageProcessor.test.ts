import assert from 'node:assert/strict';
import test from 'node:test';
import { computeProportionalResize, estimateBase64ByteLength } from './canvasImageProcessor';

test('computeProportionalResize downscales images wider than maxWidth proportionally', () => {
  assert.deepEqual(computeProportionalResize(1600, 900, 800), { width: 800, height: 450 });
  assert.deepEqual(computeProportionalResize(1200, 800, 800), { width: 800, height: 533 });
});

test('computeProportionalResize preserves smaller dimensions without upscaling', () => {
  assert.deepEqual(computeProportionalResize(640, 480, 800), { width: 640, height: 480 });
  assert.deepEqual(computeProportionalResize(800, 600, 800), { width: 800, height: 600 });
});

test('estimateBase64ByteLength handles padding and data URL prefixes', () => {
  assert.equal(estimateBase64ByteLength(''), 0);
  // "hello" in base64 is "aGVsbG8=" (5 bytes)
  assert.equal(estimateBase64ByteLength('aGVsbG8='), 5);
  assert.equal(estimateBase64ByteLength('data:image/jpeg;base64,aGVsbG8='), 5);
});
