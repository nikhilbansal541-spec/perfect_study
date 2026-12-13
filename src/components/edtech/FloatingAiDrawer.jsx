import { AnimatePresence, motion } from 'motion/react';
import { Bot, X } from 'lucide-react';
import { useState } from 'react';
import { modalBackdrop, modalCard } from '../../animations/motionVariants.js';
import { AiAssistantPanel } from './AiAssistantPanel.jsx';

export function FloatingAiDrawer({ onOpenCourse, onNavigate }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="edtech-ai-fab"
        onClick={() => setOpen(true)}
        aria-label="Open Demo AI Study Assistant"
      >
        <Bot size={18} />
        <span>AI Study Assistant</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="edtech-modal-backdrop"
            onClick={() => setOpen(false)}
          >
            <motion.div
              variants={modalCard}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="edtech-modal-card"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="m-0 text-xl flex items-center gap-2">
                  <Bot size={20} style={{ color: 'var(--accent)' }} />
                  StudyHub AI Study Assistant
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn btn-outline py-1 px-2.5"
                  aria-label="Close AI assistant"
                >
                  <X size={16} />
                </button>
              </div>

              <AiAssistantPanel
                compact
                onOpenCourse={(code) => {
                  setOpen(false);
                  onOpenCourse(code);
                }}
                onNavigate={(page) => {
                  setOpen(false);
                  onNavigate(page);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
