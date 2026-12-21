import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clamp01,
  cornerCoverRadius,
  dampAlpha,
  exponentialRadius,
  phase,
} from '../skills/domo/templates/phase-math.ts';

test('clamp01 bounds finite and non-finite inputs safely', () => {
  assert.equal(clamp01(-1), 0);
  assert.equal(clamp01(0), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1), 1);
  assert.equal(clamp01(5), 1);
  assert.equal(clamp01(Number.NEGATIVE_INFINITY), 0);
  assert.equal(clamp01(Number.POSITIVE_INFINITY), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('phase produces smooth, monotonic, reversible smoothstep curves', () => {
  assert.equal(phase(0.1, 0.2, 0.8), 0);
  assert.equal(phase(0.2, 0.2, 0.8), 0);
  assert.ok(Math.abs(phase(0.5, 0.2, 0.8) - 0.5) < 1e-12);
  assert.equal(phase(0.8, 0.2, 0.8), 1);
  assert.equal(phase(0.95, 0.2, 0.8), 1);

  // Degenerate zero-width interval does not return NaN.
  assert.equal(phase(0.4, 0.5, 0.5), 0);
  assert.equal(phase(0.5, 0.5, 0.5), 1);
  assert.equal(phase(0.6, 0.5, 0.5), 1);

  let prev = -1;
  for (let i = 0; i <= 100; i += 1) {
    const val = phase(i / 100, 0.15, 0.85);
    assert.ok(val >= prev, `phase must be monotonic at step ${i}`);
    assert.ok(val >= 0 && val <= 1);
    prev = val;
  }
});

test('exponentialRadius interpolates evenly from start to cover radius', () => {
  assert.equal(exponentialRadius(10, 1000, 0), 10);
  assert.equal(exponentialRadius(10, 1000, 0.5), 100);
  assert.equal(exponentialRadius(10, 1000, 1), 1000);
  assert.equal(exponentialRadius(0, 500, 0.5), 250);
});

test('cornerCoverRadius always reaches the farthest corner plus padding', () => {
  const r = cornerCoverRadius(0, 0, 300, 400, 2);
  assert.equal(r, 502);
  const centerR = cornerCoverRadius(500, 500, 1000, 1000, 0);
  assert.ok(Math.abs(centerR - Math.hypot(500, 500)) < 1e-9);
});

test('dampAlpha is frame-rate independent and bounded', () => {
  assert.equal(dampAlpha(0), 0);
  assert.equal(dampAlpha(-5), 0);
  assert.equal(dampAlpha(16, 0), 1);
  assert.ok(Math.abs(dampAlpha(95, 95) - (1 - Math.exp(-1))) < 1e-12);
  const oneSlow = dampAlpha(16.67, 95);
  const twoFast = 1 - Math.pow(1 - dampAlpha(16.67 / 2, 95), 2);
  assert.ok(Math.abs(oneSlow - twoFast) < 1e-9);
});
