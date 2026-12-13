import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X, Award, Sparkles } from 'lucide-react';
import {
  fadeSlideUp,
  modalBackdrop,
  modalCard,
  pageVariants,
} from '../../animations/motionVariants.js';

export function PageTransition({ routeKey, children }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div key={routeKey}>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function RevealSection({ children, className = '', delay = 0 }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={fadeSlideUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

export function TiltCard({ children, className = '', onClick }) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (event) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    setTilt({
      rx: 0,
      ry: Number((x * 3.5).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.div
      ref={cardRef}
      className={`edtech-interactive-card ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      onClick={onClick}
      animate={
        prefersReduced
          ? undefined
          : {
              rotateX: tilt.rx,
              rotateY: tilt.ry,
            }
      }
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      style={prefersReduced ? undefined : { transformPerspective: 900 }}
    >
      {children}
    </motion.div>
  );
}

export function RippleButton({
  children,
  className = 'btn btn-primary',
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}) {
  const [ripples, setRipples] = useState([]);
  const prefersReduced = useReducedMotion();

  const handleClick = (event) => {
    if (!prefersReduced) {
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev, { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 600);
    }
    if (onClick) onClick(event);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
      className={`${className} edtech-btn-ripple`}
      onClick={handleClick}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="edtech-ripple-circle"
          style={{
            width: `${r.size}px`,
            height: `${r.size}px`,
            left: `${r.x}px`,
            top: `${r.y}px`,
          }}
        />
      ))}
      {children}
    </motion.button>
  );
}

export function AnimatedCounter({ value, suffix = '' }) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    const start = 0;
    const duration = 550;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (value - start) * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value, prefersReduced]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function CircularProgress({ percent, size = 68, stroke = 6, label }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--hero-bg)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--heading)' }}>
        {label ?? `${clamped}%`}
      </span>
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="edtech-toast-stack" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="edtech-toast"
          >
            <div className="flex items-start gap-2">
              <Sparkles size={16} className="shrink-0 mt-0.5 text-amber-300" />
              <div>
                <div className="font-bold">{toast.title}</div>
                {toast.message && (
                  <div className="text-xs opacity-90 mt-0.5">{toast.message}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="bg-transparent border-none text-white/80 hover:text-white cursor-pointer p-0.5"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ConfettiCelebration({ celebration, onClose }) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!celebration || prefersReduced || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#2f6f68', '#d97706', '#16263b', '#10b981', '#f59e0b'];
    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.6 + Math.random() * 4,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
    }));

    let animId = 0;
    let frames = 0;

    const render = () => {
      frames += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (frames < 150) {
        animId = window.requestAnimationFrame(render);
      }
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [celebration, prefersReduced]);

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          variants={modalBackdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="edtech-modal-backdrop"
          onClick={onClose}
        >
          {!prefersReduced && (
            <canvas
              ref={canvasRef}
              className="fixed inset-0 pointer-events-none z-50"
            />
          )}
          <motion.div
            variants={modalCard}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="edtech-modal-card max-w-md text-center relative z-50"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="w-14 h-14 mx-auto mb-3 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--success-bg)', color: 'var(--accent)' }}
            >
              <Award size={28} />
            </div>
            <h2 className="mb-2">{celebration.title}</h2>
            <p className="mb-3 text-sm">{celebration.subtitle}</p>
            {celebration.xp > 0 && (
              <p className="font-bold text-sm mb-4" style={{ color: 'var(--accent)' }}>
                +{celebration.xp} XP Earned
              </p>
            )}
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Keep Learning
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AmbientBackground({ children, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`edtech-ambient-wrap ${className}`}>
      <div className="edtech-ambient-grid" aria-hidden="true" />
      {!prefersReduced && (
        <>
          <div className="edtech-orb edtech-orb-1" aria-hidden="true" />
          <div className="edtech-orb edtech-orb-2" aria-hidden="true" />
        </>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3" aria-hidden="true">
      <div className="edtech-skeleton h-4 w-20" />
      <div className="edtech-skeleton h-6 w-3/4" />
      <div className="edtech-skeleton h-4 w-full" />
      <div className="edtech-skeleton h-4 w-5/6" />
      <div className="edtech-skeleton h-8 w-28" />
    </div>
  );
}
