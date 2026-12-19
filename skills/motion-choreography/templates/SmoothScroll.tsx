'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, registerGsap, ScrollTrigger } from './gsap';
import { MOTION_TOKENS } from './motion-tokens';
import { registerScrollController } from './scroll';

/**
 * Unified Lenis + GSAP ticker scroll provider.
 * Keeps native OS touch inertia on mobile (`syncTouch: false`) and nested
 * horizontal snap containers free (`allowNestedScroll: true`).
 * Pair with CSS: `html.lenis { scroll-behavior: auto !important; }`.
 */
export function SmoothScroll() {
  useEffect(() => {
    registerGsap();
    const root = document.documentElement;
    const media = gsap.matchMedia();

    media.add(MOTION_TOKENS.motionQuery, () => {
      const lenis = new Lenis({
        autoRaf: false,
        duration: MOTION_TOKENS.lenis.duration,
        easing: MOTION_TOKENS.lenis.easing,
        wheelMultiplier: MOTION_TOKENS.lenis.wheelMultiplier,
        smoothWheel: true,
        syncTouch: false,
        allowNestedScroll: true,
        anchors: true,
        prevent: (node) =>
          Boolean(node.closest('dialog, textarea, [data-lenis-prevent]')),
      });

      registerScrollController(lenis);
      root.classList.add(MOTION_TOKENS.activeClass);
      lenis.on('scroll', ScrollTrigger.update);

      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);

      // Pause wheel inertia whenever a modal/drawer locks body scrolling.
      const syncBodyLock = () => {
        if (document.body.style.overflow === 'hidden') lenis.stop();
        else lenis.start();
      };
      const observer = new MutationObserver(syncBodyLock);
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['style'],
      });
      syncBodyLock();

      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        root.classList.remove(MOTION_TOKENS.activeClass);
        registerScrollController(null);
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  return null;
}
