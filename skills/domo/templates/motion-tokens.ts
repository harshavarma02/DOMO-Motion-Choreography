/**
 * Centralized motion tokens — single source of truth for scroll feel,
 * scrub smoothing, parallax deltas, reveal timing, and media queries.
 * Tune values here rather than scattering magic numbers across components.
 */
export const MOTION_TOKENS = {
  lenis: {
    duration: 1.15,
    wheelMultiplier: 1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  },
  scrub: {
    // Follow actual scroll progress. Numbers add catch-up time in seconds.
    hero: true,
    atmosphere: 0.8,
    media: 0.55,
    accent: 0.7,
  },
  parallax: {
    heroCopyY: -48,
    heroVisualYPercent: 10,
    heroVisualScale: 1.045,
    ambientX: -8,
    ambientY: 3,
    accentRotateDeg: 28,
  },
  reveal: {
    duration: 0.9,
    headingDuration: 0.65,
    ruleDuration: 1.4,
    ease: 'power3.out',
    headingEase: 'expo.out',
    ruleEase: 'power3.inOut',
    stagger: 0.065,
    headingStagger: 0.06,
    rowOffsetY: 22,
    sectionOffsetY: 32,
    start: 'clamp(top 92%)',
  },
  // Non-"lenis-" prefix is intentional: Lenis strips every lenis-* class on scroll.
  activeClass: 'smooth-scroll-active',
  reducedQuery: '(prefers-reduced-motion: reduce)',
  motionQuery: '(prefers-reduced-motion: no-preference)',
  wideQuery: '(min-width: 58rem)',
} as const;
