import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Applies smooth GSAP ScrollTrigger staggered entrance animations to elements
 * matching `[data-sh-animate]` inside the given container ref.
 * Automatically respects `prefers-reduced-motion` and cleans up via `gsap.context()`.
 */
export function useGsapScrollEffects(containerRef, deps = []) {
  useEffect(() => {
    const root = containerRef?.current;
    if (!root) return undefined;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray('[data-sh-animate="section"]', root);
      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: block,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      const staggerGroups = gsap.utils.toArray('[data-sh-animate="stagger-grid"]', root);
      staggerGroups.forEach((grid) => {
        const children = Array.from(grid.children);
        if (children.length === 0) return;
        gsap.fromTo(
          children,
          { y: 22, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
