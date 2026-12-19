'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, registerGsap, ScrollTrigger } from './gsap';
import { MOTION_TOKENS } from './motion-tokens';

gsap.registerPlugin(useGSAP);

const { scrub, parallax, reveal } = MOTION_TOKENS;

export interface ScrollChoreographyProps {
  /** Pass a route or view key to re-scope triggers cleanly on SPA navigation. */
  routeKey?: string;
}

/**
 * Drop-in scroll choreography scaffold using data attributes so motion stays
 * decoupled from styling class names.
 *
 * Suggested attributes in your JSX:
 *   - data-hero-section / data-hero-copy / data-hero-visual
 *   - data-reveal="section" | "row" | "rule"
 *   - data-scrub-rotate
 *   - data-scroll-rail (cascades children on desktop, reveals whole rail on mobile)
 */
export function ScrollChoreography({ routeKey = 'default' }: ScrollChoreographyProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerGsap();
      const media = gsap.matchMedia();
      const focusTweens = new Map<HTMLElement, gsap.core.Tween>();

      media.add(MOTION_TOKENS.motionQuery, () => {
        // 1. Reversible multi-plane hero parallax.
        const hero = document.querySelector<HTMLElement>('[data-hero-section]');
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
        gsap.utils.toArray<HTMLElement>('[data-scrub-rotate]').forEach((el) => {
          gsap.to(el, {
            rotate: parallax.accentRotateDeg,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: scrub.accent },
          });
        });

        // 3. One-shot entrances with deep-link skip, clearProps, and focusin fast-forward.
        const revealNodes = (nodes: HTMLElement[], yOffset: number, stagger = 0) => {
          nodes.forEach((node, index) => {
            if (node.getBoundingClientRect().top < window.innerHeight * reveal.aboveFoldRatio) return;
            const tween = gsap.from(node, {
              y: yOffset,
              opacity: 0,
              duration: reveal.duration,
              delay: (index % 5) * stagger,
              ease: reveal.ease,
              scrollTrigger: { trigger: node, start: reveal.start, once: true },
              onComplete: () => {
                gsap.set(node, { clearProps: 'transform,opacity,visibility,filter,clipPath' });
                focusTweens.delete(node);
              },
            });
            focusTweens.set(node, tween);
          });
        };

        revealNodes(gsap.utils.toArray<HTMLElement>('[data-reveal="section"]'), reveal.sectionOffsetY);
        revealNodes(gsap.utils.toArray<HTMLElement>('[data-reveal="row"]'), reveal.rowOffsetY, reveal.stagger);

        // Directional hairline draws.
        gsap.utils.toArray<HTMLElement>('[data-reveal="rule"]').forEach((rule) => {
          if (rule.getBoundingClientRect().top < window.innerHeight * reveal.aboveFoldRatio) return;
          gsap.from(rule, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: reveal.ruleDuration,
            ease: reveal.ruleEase,
            scrollTrigger: { trigger: rule, start: reveal.start, once: true },
            onComplete: () => {
              gsap.set(rule, { clearProps: 'transform' });
            },
          });
        });

        // Horizontal rails cascade items on desktop, reveal whole container on mobile.
        const isWide = window.matchMedia(MOTION_TOKENS.wideQuery).matches;
        gsap.utils.toArray<HTMLElement>('[data-scroll-rail]').forEach((rail) => {
          if (isWide) {
            revealNodes(Array.from(rail.children) as HTMLElement[], reveal.rowOffsetY, reveal.stagger);
          } else {
            revealNodes([rail], reveal.rowOffsetY);
          }
        });

        return () => {
          focusTweens.clear();
        };
      });

      const handleFocusIn = (event: FocusEvent) => {
        if (!(event.target instanceof Node)) return;
        for (const [el, tween] of focusTweens) {
          if (el.contains(event.target)) tween.progress(1);
        }
      };
      document.addEventListener('focusin', handleFocusIn);

      let disposed = false;
      document.fonts?.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh();
      });

      return () => {
        disposed = true;
        document.removeEventListener('focusin', handleFocusIn);
        media.revert();
      };
    },
    { dependencies: [routeKey], revertOnUpdate: true }
  );

  return <div ref={scopeRef} hidden aria-hidden="true" />;
}
