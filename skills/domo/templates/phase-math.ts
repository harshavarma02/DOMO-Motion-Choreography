/**
 * Pure, stateless, reversible progress utilities for sticky scroll choreography.
 * Zero DOM imports so every boundary and transition can be unit-tested in Node.
 */

/** Clamp any number safely into [0, 1]. */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return value > 0 ? 1 : 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Map `value` across `[from, to]` into a smoothstep-eased [0, 1] phase.
 * Reversible forwards and backwards, with safe handling when `to === from`.
 */
export function phase(value: number, from: number, to: number): number {
  if (to === from) return value >= to ? 1 : 0;
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/**
 * Exponential radius interpolation for dot-to-viewport circular reveals.
 * Feels perceptually even from small circles out past the farthest corner.
 */
export function exponentialRadius(startPx: number, coverPx: number, progress: number): number {
  if (startPx <= 0 || coverPx <= 0) return Math.max(0, coverPx * clamp01(progress));
  return startPx * Math.pow(coverPx / startPx, clamp01(progress));
}

/** Distance from an origin point to the farthest corner of a viewport box. */
export function cornerCoverRadius(
  originX: number,
  originY: number,
  width: number,
  height: number,
  padding = 2
): number {
  const dx = Math.max(Math.abs(originX), Math.abs(width - originX));
  const dy = Math.max(Math.abs(originY), Math.abs(height - originY));
  return Math.hypot(dx, dy) + padding;
}

/** Frame-rate independent exponential damping factor for rAF loops. */
export function dampAlpha(dtMs: number, timeConstantMs = 95): number {
  if (dtMs <= 0) return 0;
  if (timeConstantMs <= 0) return 1;
  return -Math.expm1(-dtMs / timeConstantMs);
}
