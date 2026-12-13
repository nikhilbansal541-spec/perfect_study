import { AnimatePresence, motion } from 'motion/react';
import { Award, Download, X } from 'lucide-react';
import { modalBackdrop, modalCard } from '../../animations/motionVariants.js';

export function CertificateModal({
  open,
  onClose,
  studentName,
  courseTitle,
  courseCode,
  instructorName,
  completed,
}) {
  const issuedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownload = () => {
    const htmlContent = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>StudyHub Certificate - ${courseCode}</title>
<style>
  body { font-family: Georgia, serif; background: #f7f3ea; color: #16263b; padding: 48px; }
  .cert { max-width: 780px; margin: 0 auto; background: #fff; border: 6px double #16263b; padding: 48px; text-align: center; }
  h1 { font-size: 32px; margin-bottom: 8px; }
  .brand { color: #2f6f68; font-weight: bold; letter-spacing: 1px; margin-bottom: 24px; }
  .name { font-size: 28px; color: #2f6f68; margin: 18px 0; border-bottom: 1px solid #ddd3bd; display: inline-block; padding: 4px 24px; }
  .meta { margin-top: 32px; font-family: Arial, sans-serif; font-size: 14px; color: #555; display: flex; justify-content: space-between; }
</style></head>
<body>
  <div class="cert">
    <div class="brand">STUDYHUB LEARNING PLATFORM</div>
    <h1>Certificate of Completion</h1>
    <p>This certifies that</p>
    <div class="name">${studentName}</div>
    <p>has successfully completed all structured lessons and assessments for</p>
    <h2>${courseCode}: ${courseTitle}</h2>
    <div class="meta">
      <span>Instructor: ${instructorName}</span>
      <span>Issued: ${issuedDate}</span>
    </div>
  </div>
</body></html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `StudyHub-Certificate-${courseCode.replace(/\s+/g, '-')}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={modalBackdrop}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="edtech-modal-backdrop"
          onClick={onClose}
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
              <h2 className="m-0">Certificate of Completion</h2>
              <button
                type="button"
                onClick={onClose}
                className="btn btn-outline py-1.5 px-2.5"
                aria-label="Close certificate"
              >
                <X size={16} />
              </button>
            </div>

            <div className="edtech-certificate">
              <div className="flex justify-center mb-3" style={{ color: 'var(--accent)' }}>
                <Award size={40} />
              </div>
              <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: 'var(--accent)' }}>
                StudyHub Learning Platform
              </p>
              <h3 className="text-2xl mb-2">Certificate of Achievement</h3>
              <p className="text-sm mb-2">
                {completed
                  ? 'This certifies that'
                  : 'Preview — Complete 100% of lessons to officially earn this certificate:'}
              </p>
              <p className="text-2xl font-bold my-3" style={{ color: 'var(--heading)', fontFamily: 'Georgia, serif' }}>
                {studentName}
              </p>
              <p className="text-sm mb-2">
                has completed the structured curriculum for
              </p>
              <p className="text-lg font-bold mb-4" style={{ color: 'var(--accent)' }}>
                {courseCode} — {courseTitle}
              </p>
              <div className="flex flex-wrap justify-between gap-4 pt-4 border-t text-xs" style={{ borderColor: 'var(--border)' }}>
                <span>Instructor: {instructorName}</span>
                <span>Date: {issuedDate}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 mt-5">
              <button
                type="button"
                className="btn btn-primary inline-flex items-center gap-2"
                onClick={handleDownload}
              >
                <Download size={16} />
                Download Certificate
              </button>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
