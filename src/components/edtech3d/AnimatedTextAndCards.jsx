import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * GSAP word-level blur & slide reveal heading that preserves exact tag, class, typography, and text.
 */
export function AnimatedSplitHeading({
  as: Tag = 'h1',
  children,
  className = '',
  delay = 0.05,
}) {
  const headingRef = useRef(null);
  const text = typeof children === 'string' ? children : '';

  useEffect(() => {
    const el = headingRef.current;
    if (!el || !text) return undefined;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll('.sh3d-word-span');
      if (spans.length === 0) return;
      gsap.fromTo(
        spans,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.035,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay]);

  if (!text) {
    return <Tag className={className}>{children}</Tag>;
  }

  const words = text.split(' ');

  return (
    <Tag ref={headingRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="sh3d-word-span" aria-hidden="true">
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}

/**
 * 3D perspective tilt + cursor spotlight + animated border sweep wrapper.
 * Wraps existing `.card` or `<CourseCard />` without altering original dimensions or inner markup.
 */
export function TiltGlowCard3D({ children, className = '', maxTilt = 6 }) {
  const shellRef = useRef(null);

  const handleMove = (event) => {
    const el = shellRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(1, rect.width);
    const py = (event.clientY - rect.top) / Math.max(1, rect.height);

    el.style.setProperty('--sh3d-mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--sh3d-my', `${(py * 100).toFixed(1)}%`);

    if (maxTilt > 0) {
      const ry = (px - 0.5) * Math.min(maxTilt, 4);
      el.style.transform = `perspective(950px) rotateY(${ry.toFixed(2)}deg)`;
    }
  };

  const handleLeave = () => {
    const el = shellRef.current;
    if (!el) return;
    if (maxTilt > 0) {
      el.style.transform = 'perspective(950px) rotateY(0deg)';
    }
  };

  return (
    <div
      ref={shellRef}
      className={`sh3d-tilt-shell ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="sh3d-tilt-spotlight" aria-hidden="true" />
      {children}
    </div>
  );
}

/**
 * Interactive 3D flip card container for flashcards or quick course syllabus previews.
 */
export function FlipStudyCard3D({ front, back, className = '' }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className={`sh3d-flip-scene ${className}`}>
      <div
        className={`sh3d-flip-inner ${flipped ? 'is-flipped' : ''}`}
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-pressed={flipped}
      >
        <div className="sh3d-flip-face">{front}</div>
        <div className="sh3d-flip-face sh3d-flip-back">{back}</div>
      </div>
    </div>
  );
}
