import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

/**
 * Registers ScrollTrigger once on the client with lagSmoothing disabled and
 * mobile browser-chrome resizes ignored so scrubbed layers never rubber-band.
 */
export function registerGsap(): typeof gsap {
  if (typeof window !== 'undefined' && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({ ignoreMobileResize: true });
    registered = true;
  }
  return gsap;
}

export function createGsapContext(
  scope: HTMLElement | null,
  callback: (ctx: gsap.Context) => void
): () => void {
  registerGsap();
  if (!scope || typeof window === 'undefined') return () => {};
  const ctx = gsap.context(callback, scope);
  return () => ctx.revert();
}

export { gsap, ScrollTrigger };
