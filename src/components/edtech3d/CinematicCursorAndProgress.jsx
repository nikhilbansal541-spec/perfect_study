import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

/**
 * Combines:
 * 1. Smooth top reading/scroll progress bar
 * 2. Route-transition light sweep bar
 * 3. Smooth damped cursor-following radial spotlight (desktop only)
 */
export function CinematicCursorAndProgress({ currentPage }) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const glowRef = useRef(null);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (isCoarse) return undefined;

    const target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
    const current = { ...target };
    let visible = false;
    let rafId = 0;

    const onMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible && glowRef.current) {
        visible = true;
        glowRef.current.style.opacity = '1';
      }
    };

    const onLeave = () => {
      visible = false;
      if (glowRef.current) glowRef.current.style.opacity = '0';
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !glowRef.current) return;
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      glowRef.current.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [prefersReduced]);

  return (
    <>
      <div className="sh3d-scroll-progress" aria-hidden="true">
        <motion.div
          className="sh3d-scroll-progress-bar"
          style={{ scaleX: prefersReduced ? scrollYProgress : smoothScaleX }}
        />
      </div>

      {!prefersReduced && (
        <div key={currentPage} className="sh3d-route-bar" aria-hidden="true" />
      )}

      {!prefersReduced && (
        <div
          ref={glowRef}
          className="sh3d-cursor-glow"
          style={{ opacity: 0 }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
