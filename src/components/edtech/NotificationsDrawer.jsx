import { AnimatePresence, motion } from 'motion/react';
import { Bell, Check, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLearning } from '../../context/LearningContext.jsx';

export function NotificationsDrawer() {
  const { state, markNotificationRead, markAllNotificationsRead } = useLearning();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleHashChange = () => {
      setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="edtech-notif-wrap">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="edtech-subnav-btn relative"
        aria-label="Announcements and notifications"
        aria-expanded={open}
      >
        <Bell size={15} />
        <span className="hidden sm:inline">Alerts</span>
        {unreadCount > 0 && (
          <span className="edtech-notif-badge tabular-nums">{unreadCount}</span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="edtech-notif-popover"
            role="dialog"
            aria-label="Announcements and notifications"
          >
            <div
              className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <span
                className="font-bold text-xs leading-snug"
                style={{ color: 'var(--heading)' }}
              >
                Announcements &amp; Notifications
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-bold bg-transparent border-none p-0 cursor-pointer inline-flex items-center gap-1"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Check size={12} />
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="bg-transparent border-none p-0.5 cursor-pointer opacity-70 hover:opacity-100"
                  style={{ color: 'var(--heading)' }}
                  aria-label="Close notifications"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
              {state.notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className="w-full text-left p-2.5 rounded border text-xs cursor-pointer transition-colors"
                  style={{
                    borderColor: notif.read ? 'var(--border-subtle)' : 'var(--accent)',
                    background: notif.read ? 'var(--page-bg)' : 'var(--success-bg)',
                    color: 'var(--text)',
                  }}
                >
                  <div className="font-bold flex items-start justify-between gap-2 leading-snug">
                    <span className="min-w-0 break-words">{notif.title}</span>
                    <span
                      className="text-[11px] font-normal shrink-0 whitespace-nowrap"
                      style={{ color: 'var(--muted)' }}
                    >
                      {notif.time}
                    </span>
                  </div>
                  <div className="mt-1 opacity-90 leading-relaxed break-words">
                    {notif.body}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
