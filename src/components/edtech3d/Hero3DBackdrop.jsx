import { Suspense, lazy, useEffect, useRef } from 'react';
import { CanvasErrorBoundary } from './CanvasErrorBoundary.jsx';

const HeroEducationalScene = lazy(() => import('./HeroEducationalScene.jsx'));

/**
 * Non-intrusive 3D backdrop layered inside existing `.hero` sections.
 * Tracks mouse pointer softly via window listener so buttons & text stay 100% interactive.
 */
export function Hero3DBackdrop() {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (event) => {
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return (
    <div className="sh3d-hero-backdrop" aria-hidden="true">
      <div className="sh3d-hero-aurora" />
      <div className="sh3d-hero-canvas-slot">
        <CanvasErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <HeroEducationalScene pointerRef={pointerRef} />
          </Suspense>
        </CanvasErrorBoundary>
      </div>
    </div>
  );
}
