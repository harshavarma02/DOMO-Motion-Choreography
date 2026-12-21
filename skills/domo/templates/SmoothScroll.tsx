'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, registerGsap, ScrollTrigger } from './gsap';
import { MOTION_TOKENS } from './motion-tokens';
import { registerScrollController } from './scroll';

// A shared layout and a route may overlap during navigation.
let users = 0;
let release: (() => void) | undefined;

function connect() {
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
    let pausedByLock = false;
    const syncBodyLock = () => {
      const overflow = getComputedStyle(document.body).overflowY;
      if (overflow === 'hidden' || overflow === 'clip') {
        if (!lenis.isStopped) {
          lenis.stop();
          pausedByLock = true;
        }
      } else if (pausedByLock) {
        pausedByLock = false;
        lenis.start();
      }
    };
    const observer = new MutationObserver(syncBodyLock);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'class'],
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
}

export function SmoothScroll() {
  useEffect(() => {
    if (!users) release = connect();
    users++;
    return () => {
      if (--users === 0) {
        release?.();
        release = undefined;
      }
    };
  }, []);

  return null;
}
