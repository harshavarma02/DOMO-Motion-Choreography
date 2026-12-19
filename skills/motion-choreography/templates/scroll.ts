import type Lenis from 'lenis';
import { MOTION_TOKENS } from './motion-tokens';

let controller: Lenis | null = null;

export function registerScrollController(value: Lenis | null) {
  controller = value;
}

/** Shared by anchor links and programmatic jumps so two scroll animators never compete. */
export function scrollToPosition(top: number) {
  if (controller) {
    controller.scrollTo(top, { duration: MOTION_TOKENS.lenis.duration });
    return;
  }
  const reduced = window.matchMedia(MOTION_TOKENS.reducedQuery).matches;
  window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
}

export function resetScrollTop() {
  if (controller) controller.scrollTo(0, { immediate: true });
  else window.scrollTo({ top: 0, behavior: 'instant' });
}
