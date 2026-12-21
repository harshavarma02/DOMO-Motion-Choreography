import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

/** Register the plugin without changing ticker settings for other animations. */
export function registerGsap(): typeof gsap {
  if (typeof window !== 'undefined' && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return gsap;
}

// Register before React creates any component-scoped GSAP context.
// Otherwise Strict Mode cleanup can cancel ScrollTrigger's startup timer.
registerGsap();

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
