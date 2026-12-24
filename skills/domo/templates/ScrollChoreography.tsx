'use client';

import type { RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, registerGsap, ScrollTrigger } from './gsap';
import { MOTION_TOKENS } from './motion-tokens';

gsap.registerPlugin(useGSAP);

const { scrub, parallax, reveal } = MOTION_TOKENS;

export interface ScrollChoreographyProps {
  /** Pass a route or view key to re-scope triggers cleanly on SPA navigation. */
  routeKey?: string;
  /** Limits selectors only. Triggers and visibility checks still use the viewport. */
  scope?: RefObject<HTMLElement | null>;
}

/**
 * Document-scroll example. Keep options in nested listboxes out of these
 * reveals. An aria-activedescendant change need not fire focusin on the row.
 *
 * Suggested attributes in your JSX:
 *   - data-hero-section / data-hero-copy / data-hero-visual
 *   - data-reveal="section" | "row" | "rule"
 *   - data-scrub-rotate
 *   - data-scroll-rail (cascades children on desktop, reveals whole rail on mobile)
 */
export function ScrollChoreography({ routeKey = 'default', scope }: ScrollChoreographyProps) {
  useGSAP(
    () => {
      const root = scope ? scope.current : document;
      if (!root) return;
      const select = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));
      registerGsap();
      const media = gsap.matchMedia();
      const focusTweens = new Map<HTMLElement, gsap.core.Tween>();

      const canReveal = (node: HTMLElement) =>
        node.getBoundingClientRect().top >= window.innerHeight && !node.contains(document.activeElement);

      // Restore the element's original inline styles when a reveal finishes.
      const revealNodes = (nodes: HTMLElement[], yOffset: number, stagger = 0) => {
        nodes.forEach((node, index) => {
          if (!canReveal(node)) return;
          const tween = gsap.from(node, {
            y: yOffset,
            opacity: 0,
            duration: reveal.duration,
            delay: Math.min(index, 4) * stagger,
            ease: reveal.ease,
            scrollTrigger: { trigger: node, start: reveal.start, once: true },
            onComplete(this: gsap.core.Tween) {
              this.revert();
              focusTweens.delete(node);
            },
          });
          focusTweens.set(node, tween);
        });
      };

      media.add(MOTION_TOKENS.motionQuery, () => {
        // 1. Reversible multi-plane hero parallax.
        const hero = root.querySelector<HTMLElement>('[data-hero-section]');
        if (hero) {
          const copy = hero.querySelector<HTMLElement>('[data-hero-copy]');
          const visual = hero.querySelector<HTMLElement>('[data-hero-visual]');
          if (copy) {
            gsap.to(copy, {
              y: parallax.heroCopyY,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: scrub.hero },
            });
          }
          if (visual) {
            gsap.to(visual, {
              yPercent: parallax.heroVisualYPercent,
              scale: parallax.heroVisualScale,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: scrub.hero },
            });
          }
        }

        // 2. Decorative scrubbed rotation (e.g. orbit ring or emblem).
        select('[data-scrub-rotate]').forEach((el) => {
          gsap.to(el, {
            rotate: parallax.accentRotateDeg,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: scrub.accent },
          });
        });

        const standalone = (node: HTMLElement) => !node.closest('[data-scroll-rail]');
        revealNodes(select('[data-reveal="section"]').filter(standalone), reveal.sectionOffsetY);
        revealNodes(select('[data-reveal="row"]').filter(standalone), reveal.rowOffsetY, reveal.stagger);

        // Directional hairline draws.
        select('[data-reveal="rule"]').forEach((rule) => {
          if (!canReveal(rule)) return;
          gsap.from(rule, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: reveal.ruleDuration,
            ease: reveal.ruleEase,
            scrollTrigger: { trigger: rule, start: reveal.start, once: true },
            onComplete(this: gsap.core.Tween) {
              this.revert();
            },
          });
        });

        return () => focusTweens.clear();
      });

      // Rebuild only the rails when the layout crosses the breakpoint.
      const rails = select('[data-scroll-rail]');
      if (rails.length) {
        const queries = { motion: MOTION_TOKENS.motionQuery, wide: MOTION_TOKENS.wideQuery };
        media.add(queries, ({ conditions }) => {
          // GSAP invokes this callback when *any* condition matches.
          if (!conditions?.motion) return;
          const targets: HTMLElement[] = [];
          for (const rail of rails) {
            const children = Array.from(rail.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
            const nodes = conditions.wide ? children : [rail];
            targets.push(...nodes);
            revealNodes(nodes, reveal.rowOffsetY, reveal.stagger);
          }
          return () => targets.forEach(node => focusTweens.delete(node));
        });
      }

      const handleFocusIn = (event: Event) => {
        if (!(event.target instanceof Node)) return;
        for (const [el, tween] of focusTweens) {
          if (el.contains(event.target)) tween.progress(1);
        }
      };
      root.addEventListener('focusin', handleFocusIn);

      let disposed = false;
      document.fonts?.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh();
      });

      return () => {
        disposed = true;
        root.removeEventListener('focusin', handleFocusIn);
        media.revert();
      };
    },
    { dependencies: [routeKey, scope], revertOnUpdate: true }
  );

  return null;
}
