'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from './gsap';
import { MOTION_TOKENS } from './motion-tokens';

gsap.registerPlugin(useGSAP);

export interface MaskedHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}

/**
 * Overflow-clipped word reveal for short display headlines (ideally <= 8 words).
 * Renders immediately in its final position when prefers-reduced-motion is active.
 */
export function MaskedHeading({
  text,
  as: Component = 'h2',
  className = '',
  delay = 0,
}: MaskedHeadingProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useGSAP(() => {
    const root = ref.current;
    if (!root) return;

    const media = gsap.matchMedia();
    media.add(MOTION_TOKENS.motionQuery, () => {
      const items = root.querySelectorAll<HTMLElement>('[data-masked-word]');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y: '105%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: MOTION_TOKENS.reveal.headingDuration,
          delay,
          stagger: MOTION_TOKENS.reveal.headingStagger,
          ease: MOTION_TOKENS.reveal.headingEase,
          onComplete: () => {
            gsap.set(items, { clearProps: 'transform,opacity' });
          },
        }
      );
    });
    return () => media.revert();
  }, { dependencies: [Component, delay, text], revertOnUpdate: true });

  return (
    <Component
      ref={ref}
      aria-label={text}
      className={className}
      style={{ display: 'flex', flexWrap: 'wrap', columnGap: '0.25em', rowGap: '0.1em' }}
    >
      {words.map((word, index) => (
        <span
          aria-hidden="true"
          key={`${word}-${index}`}
          style={{ display: 'inline-flex', overflow: 'hidden' }}
        >
          <span
            data-masked-word=""
            style={{ display: 'inline-block', transformOrigin: 'bottom left', paddingBottom: '0.06em' }}
          >
            {word}
          </span>
        </span>
      ))}
    </Component>
  );
}
