import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  HelpCircle,
  Lock,
  MessageSquare,
  Play,
  Star,
  Unlock,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import { COURSE_METADATA, getAllLessonsForCourse } from '../data/edtechData.js';
import { useLearning } from '../context/LearningContext.jsx';
import { accordionVariants } from '../animations/motionVariants.js';
import {
  AmbientBackground,
  RippleButton,
  TiltCard,
} from '../components/edtech/MotionPrimitives.jsx';
import { CertificateModal } from '../components/edtech/CertificateModal.jsx';
import { Hero3DBackdrop } from '../components/edtech3d/Hero3DBackdrop.jsx';
import { CanvasErrorBoundary } from '../components/edtech3d/CanvasErrorBoundary.jsx';
import { AnimatedSplitHeading } from '../components/edtech3d/AnimatedTextAndCards.jsx';

const InteractiveLearningLab3D = lazy(() =>
  import('../components/edtech3d/InteractiveLearningLab3D.jsx'),
);

function formatTime(sec) {
  const mins = Math.floor((sec || 0) / 60);
  const rem = Math.floor((sec || 0) % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function CourseDetailPage({
  courseCode,
  initialLessonId,
  currentUser,
  onOpenCourse,
  onNavigate,
}) {
  const {
    state,
    getCourseProgress,
    enrollCourse,
    recordRecentlyViewed,
    toggleBookmark,
    markLessonCompleted,
    toggleTopicCompleted,
    saveVideoPosition,
    saveLectureNote,
    addNotebookEntry,
    recordQuizResult,
    addCourseReview,
    addForumPost,
  } = useLearning();

  const course = COURSES.find((c) => c.code === courseCode) || COURSES[0];
  const meta = COURSE_METADATA[course.code];
  const allLessons = useMemo(() => getAllLessonsForCourse(course.code), [course.code]);

  const [activeLessonId, setActiveLessonId] = useState(
    initialLessonId || allLessons[0]?.id || '',
  );
  const [openChapters, setOpenChapters] = useState(() =>
    Object.fromEntries((meta?.chapters || []).map((ch) => [ch.id, true])),
  );
  const [unlockedOverride, setUnlockedOverride] = useState(false);
  const [activeTab, setActiveTab] = useState('notes');
  const [playbackSpeed, setPlaybackSpeed] = useState('1x');
  const [watchPosition, setWatchPosition] = useState(0);
  const [noteDraft, setNoteDraft] = useState('');
  const [pdfPageIdx, setPdfPageIdx] = useState(0);
  const [pdfZoom, setPdfZoom] = useState(100);
  const [openAnswerIdx, setOpenAnswerIdx] = useState(null);
  const [mcqSelections, setMcqSelections] = useState({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [doubtTitle, setDoubtTitle] = useState('');
  const [doubtBody, setDoubtBody] = useState('');
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    recordRecentlyViewed(course.code);
    enrollCourse(course.code);
  }, [course.code, enrollCourse, recordRecentlyViewed]);

  useEffect(() => {
    if (initialLessonId && allLessons.some((l) => l.id === initialLessonId)) {
      setActiveLessonId(initialLessonId);
    } else if (allLessons[0]) {
      setActiveLessonId(allLessons[0].id);
    }
  }, [course.code, initialLessonId, allLessons]);

  const activeLessonIndex = Math.max(
    0,
    allLessons.findIndex((l) => l.id === activeLessonId),
  );
  const activeLesson = allLessons[activeLessonIndex] || allLessons[0];

  useEffect(() => {
    if (!activeLesson) return;
    setWatchPosition(state.videoPositions[activeLesson.id] || 0);
    setNoteDraft(state.lectureNotes[activeLesson.id] || '');
    setPdfPageIdx(0);
    setOpenAnswerIdx(null);
    setMcqSelections({});
    setMcqSubmitted(false);
  }, [activeLesson?.id]);

  const progress = getCourseProgress(course.code);
  const isBookmarked = state.bookmarkedCodes.includes(course.code);
  const isLessonDone = activeLesson
    ? state.completedLessonIds.includes(activeLesson.id)
    : false;
  const savedPos = activeLesson ? state.videoPositions[activeLesson.id] || 0 : 0;

  const isChapterLocked = (chapter) => {
    if (unlockedOverride || !chapter.unlockRequirement) return false;
    return progress.completed < chapter.unlockRequirement;
  };

  const handleDownloadNotes = () => {
    if (!activeLesson) return;
    const text = [
      `StudyHub Lecture Notes — ${course.code}: ${course.title}`,
      `Lesson: ${activeLesson.title}`,
      `Instructor: ${meta?.instructor.name}`,
      '',
      'Summary:',
      activeLesson.summary,
      '',
      'PDF Study Sheets:',
      ...activeLesson.pdfPages,
      '',
      'Important Questions:',
      ...activeLesson.importantQuestions.map((item, idx) => `${idx + 1}. ${item.q}\n   Answer: ${item.a}`),
      '',
      'Your Personal Notes:',
      noteDraft || '(No personal notes recorded yet)',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.code.replace(/\s+/g, '-')}-${activeLesson.id}-notes.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMcqSubmit = () => {
    if (!activeLesson || activeLesson.mcqs.length === 0) return;
    setMcqSubmitted(true);
    const score = activeLesson.mcqs.reduce(
      (sum, q) => (mcqSelections[q.id] === q.correctIndex ? sum + 1 : sum),
      0,
    );
    recordQuizResult(
      `lesson-${activeLesson.id}`,
      `${course.code} · ${activeLesson.title}`,
      score,
      activeLesson.mcqs.length,
    );
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    if (!reviewComment.trim()) return;
    addCourseReview(
      course.code,
      currentUser?.name || 'StudyHub Student',
      reviewRating,
      reviewComment,
    );
    setReviewComment('');
  };

  const handleDoubtSubmit = (event) => {
    event.preventDefault();
    if (!doubtTitle.trim() || !doubtBody.trim()) return;
    addForumPost({
      type: 'doubt',
      courseCode: course.code,
      author: currentUser?.name || 'StudyHub Student',
      title: doubtTitle,
      body: doubtBody,
    });
    setDoubtTitle('');
    setDoubtBody('');
  };

  const relatedCourses = COURSES.filter((c) => c.code !== course.code).slice(0, 3);
  const reviews = state.courseReviews[course.code] || [];

  return (
    <AmbientBackground>
      <section className="hero sh3d-hero-enhanced">
        <Hero3DBackdrop />
        <div className="container">
          <button
            type="button"
            className="btn btn-outline py-1 px-3 text-xs mb-4 inline-flex items-center gap-1.5"
            onClick={() => onNavigate('courses')}
          >
            <ArrowLeft size={14} />
            Back to Course Catalog
          </button>

          <div className="flex flex-wrap justify-between gap-6 items-start">
            <div className="max-w-2xl">
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--accent)' }}>
                {course.code} · {meta?.category} · {meta?.difficulty} · {allLessons.length} Lessons · {course.duration}
              </div>
              <AnimatedSplitHeading as="h1" className="mb-2">
                {course.title}
              </AnimatedSplitHeading>
              <p className="mb-3">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
                <span className="inline-flex items-center gap-1">
                  <Star size={15} className="text-amber-500 fill-amber-500" />
                  {meta?.rating} ({(meta?.reviewCount || 80) + reviews.length} reviews)
                </span>
                <span className="tabular-nums">
                  Course Progress: {progress.completed}/{progress.total} ({progress.percent}%)
                </span>
              </div>
              <div className="edtech-progress-track mt-3 max-w-md">
                <div
                  className="edtech-progress-fill"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>

            <div className="card w-full sm:w-auto sm:min-w-64 max-w-xs">
              <div className="text-xs font-bold uppercase mb-1" style={{ color: 'var(--accent)' }}>
                Instructor Profile
              </div>
              <h3 className="text-base mb-0.5">{meta?.instructor.name}</h3>
              <div className="text-xs font-bold mb-2" style={{ color: 'var(--muted)' }}>
                {meta?.instructor.role}
              </div>
              <p className="text-xs mb-2">{meta?.instructor.bio}</p>
              <div className="text-xs font-bold mb-3" style={{ color: 'var(--heading)' }}>
                Doubt Hours: {meta?.instructor.officeHours}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
                  onClick={() => toggleBookmark(course.code)}
                >
                  <Bookmark size={14} className={isBookmarked ? 'fill-current' : ''} />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
                  onClick={() => setShowCertificate(true)}
                >
                  <Award size={14} />
                  Certificate
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container">
          <div className="edtech-course-layout">
            {/* Left Main Player + Interactive Tabs */}
            <div className="space-y-6">
              {activeLesson && (
                <div className="card">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {activeLesson.chapterTitle}
                    </span>
                    <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--muted)' }}>
                      {activeLesson.durationMin} min · Speed {playbackSpeed}
                    </span>
                  </div>
                  <h2 className="text-xl mb-2">{activeLesson.title}</h2>
                  <p className="text-sm mb-3">{activeLesson.summary}</p>

                  <div className="video-frame">
                    <iframe
                      title={activeLesson.title}
                      src={`https://www.youtube.com/embed/${activeLesson.youtubeId}${
                        savedPos > 0 ? `?start=${savedPos}` : ''
                      }`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>

                  {/* Interactive Player Controls & Resume Tracker */}
                  <div
                    className="p-3 rounded border mb-4 space-y-3"
                    style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold tabular-nums">
                        Watched Position: {formatTime(watchPosition)} / {formatTime(activeLesson.durationSec)}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="font-bold flex items-center gap-1">
                          Speed:
                          <select
                            aria-label="Playback speed"
                            value={playbackSpeed}
                            onChange={(e) => setPlaybackSpeed(e.target.value)}
                            className="border rounded px-1.5 py-0.5"
                            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                          >
                            <option value="1x">1x</option>
                            <option value="1.25x">1.25x</option>
                            <option value="1.5x">1.5x</option>
                            <option value="2x">2x</option>
                          </select>
                        </label>
                        {savedPos > 0 && (
                          <button
                            type="button"
                            className="btn btn-outline py-1 px-2 text-xs inline-flex items-center gap-1"
                            onClick={() => setWatchPosition(savedPos)}
                          >
                            <Play size={12} />
                            Resume {formatTime(savedPos)}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        aria-label="Lecture progress scrubber"
                        min={0}
                        max={activeLesson.durationSec}
                        value={watchPosition}
                        onChange={(e) => {
                          const nextVal = Number(e.target.value);
                          setWatchPosition(nextVal);
                          saveVideoPosition(activeLesson.id, nextVal);
                        }}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={activeLessonIndex <= 0}
                        className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1 disabled:opacity-40"
                        onClick={() =>
                          setActiveLessonId(allLessons[activeLessonIndex - 1].id)
                        }
                      >
                        <ArrowLeft size={14} />
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={activeLessonIndex >= allLessons.length - 1}
                        className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1 disabled:opacity-40"
                        onClick={() =>
                          setActiveLessonId(allLessons[activeLessonIndex + 1].id)
                        }
                      >
                        Next
                        <ArrowRight size={14} />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1"
                        onClick={handleDownloadNotes}
                      >
                        <Download size={14} />
                        Download Notes
                      </button>
                      <RippleButton
                        className={`btn py-1.5 px-3 text-xs inline-flex items-center gap-1.5 ${
                          isLessonDone ? 'btn-outline' : 'btn-primary'
                        }`}
                        onClick={() =>
                          markLessonCompleted(
                            course.code,
                            activeLesson.id,
                            activeLesson.title,
                          )
                        }
                      >
                        <CheckCircle2 size={14} />
                        {isLessonDone ? 'Completed ✓' : 'Mark Completed'}
                      </RippleButton>
                    </div>
                  </div>
                </div>
              )}

              {/* Classroom Workspace Tabs */}
              {activeLesson && (
                <div className="card">
                  <div className="edtech-filter-bar mb-4 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                    {[
                      { id: 'notes', label: 'Notes & PDF Viewer' },
                      { id: 'questions', label: 'Important Questions' },
                      { id: 'mcqs', label: `Chapter MCQs (${activeLesson.mcqs.length})` },
                      { id: 'reviews', label: 'Reviews & Doubts' },
                      { id: 'model3d', label: '3D Visual Lab' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className={`edtech-filter-btn ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {activeTab === 'notes' && (
                    <div className="space-y-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <h3 className="text-base m-0 inline-flex items-center gap-1.5">
                            <FileText size={16} style={{ color: 'var(--accent)' }} />
                            PDF Notes Viewer (Page {pdfPageIdx + 1} of {activeLesson.pdfPages.length})
                          </h3>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="btn btn-outline py-1 px-2 text-xs"
                              disabled={pdfPageIdx === 0}
                              onClick={() => setPdfPageIdx((p) => Math.max(0, p - 1))}
                            >
                              Prev Page
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline py-1 px-2 text-xs"
                              disabled={pdfPageIdx >= activeLesson.pdfPages.length - 1}
                              onClick={() =>
                                setPdfPageIdx((p) =>
                                  Math.min(activeLesson.pdfPages.length - 1, p + 1),
                                )
                              }
                            >
                              Next Page
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline py-1 px-2 text-xs"
                              onClick={() => setPdfZoom((z) => (z === 100 ? 112 : 100))}
                            >
                              Zoom {pdfZoom}%
                            </button>
                          </div>
                        </div>
                        <div
                          className="edtech-pdf-sheet"
                          style={{ fontSize: `${pdfZoom}%` }}
                        >
                          <p className="m-0">{activeLesson.pdfPages[pdfPageIdx]}</p>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base mb-2">Lecture Personal Notes</h3>
                        <textarea
                          rows={4}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Write key formulas, timestamps, or takeaways for this lecture..."
                          className="w-full p-2.5 rounded border text-sm"
                          style={{
                            background: 'var(--page-bg)',
                            borderColor: 'var(--border)',
                            color: 'var(--text)',
                          }}
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                          <button
                            type="button"
                            className="btn btn-primary py-1.5 px-3 text-xs"
                            onClick={() => saveLectureNote(activeLesson.id, noteDraft)}
                          >
                            Save Lecture Note
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline py-1.5 px-3 text-xs"
                            onClick={() => {
                              if (!noteDraft.trim()) return;
                              addNotebookEntry(
                                course.code,
                                activeLesson.title,
                                noteDraft,
                              );
                            }}
                          >
                            Pin to Digital Notebook
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'questions' && (
                    <div className="space-y-3">
                      <h3 className="text-base">Important Exam & Interview Questions</h3>
                      {activeLesson.importantQuestions.map((item, idx) => {
                        const open = openAnswerIdx === idx;
                        return (
                          <div
                            key={idx}
                            className="p-3 rounded border"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            <button
                              type="button"
                              className="w-full text-left font-bold text-sm flex items-center justify-between gap-2 bg-transparent border-none p-0 cursor-pointer"
                              style={{ color: 'var(--heading)' }}
                              onClick={() => setOpenAnswerIdx(open ? null : idx)}
                            >
                              <span>{item.q}</span>
                              <ChevronDown
                                size={16}
                                className={`transition-transform ${open ? 'rotate-180' : ''}`}
                              />
                            </button>
                            <AnimatePresence>
                              {open && (
                                <motion.div
                                  variants={accordionVariants}
                                  initial="collapsed"
                                  animate="expanded"
                                  exit="collapsed"
                                  className="text-sm mt-2 pt-2 border-t"
                                  style={{ borderColor: 'var(--border-subtle)' }}
                                >
                                  {item.a}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === 'mcqs' && (
                    <div className="space-y-4">
                      <h3 className="text-base">Chapter Practice MCQs</h3>
                      {activeLesson.mcqs.map((q, qIdx) => {
                        const selected = mcqSelections[q.id];
                        return (
                          <div
                            key={q.id}
                            className="p-3 rounded border space-y-2"
                            style={{ borderColor: 'var(--border)' }}
                          >
                            <div className="font-bold text-sm">
                              Q{qIdx + 1}. {q.question}
                            </div>
                            <div className="space-y-1.5">
                              {q.options.map((opt, optIdx) => {
                                const isSelected = selected === optIdx;
                                const isCorrect = optIdx === q.correctIndex;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={mcqSubmitted}
                                    onClick={() =>
                                      setMcqSelections((prev) => ({
                                        ...prev,
                                        [q.id]: optIdx,
                                      }))
                                    }
                                    className="w-full text-left px-3 py-2 rounded border text-sm cursor-pointer transition-colors"
                                    style={{
                                      borderColor: mcqSubmitted
                                        ? isCorrect
                                          ? 'var(--accent)'
                                          : isSelected
                                            ? '#a6412e'
                                            : 'var(--border)'
                                        : isSelected
                                          ? 'var(--accent)'
                                          : 'var(--border)',
                                      background: mcqSubmitted
                                        ? isCorrect
                                          ? 'var(--success-bg)'
                                          : 'var(--page-bg)'
                                        : isSelected
                                          ? 'var(--hero-bg)'
                                          : 'var(--page-bg)',
                                    }}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {mcqSubmitted && (
                              <p className="text-xs m-0 pt-1" style={{ color: 'var(--accent)' }}>
                                Explanation: {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}

                      <div className="flex gap-2">
                        {!mcqSubmitted ? (
                          <RippleButton className="btn btn-primary text-xs" onClick={handleMcqSubmit}>
                            Check Answers & Score
                          </RippleButton>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-outline text-xs"
                            onClick={() => {
                              setMcqSelections({});
                              setMcqSubmitted(false);
                            }}
                          >
                            Retry Chapter MCQs
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div className="space-y-6">
                      <form onSubmit={handleDoubtSubmit} className="space-y-2.5 pb-5 border-b" style={{ borderColor: 'var(--border)' }}>
                        <h3 className="text-base inline-flex items-center gap-1.5">
                          <HelpCircle size={16} style={{ color: 'var(--accent)' }} />
                          Ask a Doubt for This Lecture
                        </h3>
                        <input
                          type="text"
                          value={doubtTitle}
                          onChange={(e) => setDoubtTitle(e.target.value)}
                          placeholder="Short summary of your doubt..."
                          className="w-full p-2 rounded border text-sm"
                          style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                        />
                        <textarea
                          rows={2}
                          value={doubtBody}
                          onChange={(e) => setDoubtBody(e.target.value)}
                          placeholder="Describe where you got stuck..."
                          className="w-full p-2 rounded border text-sm"
                          style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                        />
                        <button type="submit" className="btn btn-primary py-1.5 px-3 text-xs">
                          Post Doubt to Forum
                        </button>
                      </form>

                      <form onSubmit={handleReviewSubmit} className="space-y-2.5">
                        <h3 className="text-base inline-flex items-center gap-1.5">
                          <MessageSquare size={16} style={{ color: 'var(--accent)' }} />
                          Student Reviews
                        </h3>
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span>Rating:</span>
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            className="border rounded px-2 py-1"
                            style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                          >
                            <option value={5}>5 ★</option>
                            <option value={4}>4 ★</option>
                            <option value={3}>3 ★</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share feedback on this course..."
                          className="w-full p-2 rounded border text-sm"
                          style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                        />
                        <button type="submit" className="btn btn-outline py-1.5 px-3 text-xs">
                          Submit Review
                        </button>
                      </form>

                      {reviews.length > 0 && (
                        <div className="space-y-2">
                          {reviews.map((rev) => (
                            <div
                              key={rev.id}
                              className="p-3 rounded border text-sm"
                              style={{ borderColor: 'var(--border)' }}
                            >
                              <div className="font-bold">
                                {rev.author} · {rev.rating} ★
                              </div>
                              <p className="m-0 text-xs mt-1">{rev.comment}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'model3d' && (
                    <div className="space-y-3">
                      <h3 className="text-base m-0">Interactive 3D Concept Model</h3>
                      <p className="text-xs m-0" style={{ color: 'var(--muted)' }}>
                        Orbit and zoom the 3D educational model relevant to {course.code}.
                      </p>
                      <CanvasErrorBoundary fallback={null}>
                        <Suspense
                          fallback={
                            <div className="sh3d-lab-stage flex items-center justify-center text-sm">
                              Loading 3D Visual Lab...
                            </div>
                          }
                        >
                          <InteractiveLearningLab3D
                            initialModel={
                              course.code.startsWith('DES')
                                ? 'geometry'
                                : course.code.startsWith('DAT')
                                  ? 'atom'
                                  : 'bst'
                            }
                          />
                        </Suspense>
                      </CanvasErrorBoundary>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Sidebar: Curriculum Accordion & Topic Checklist */}
            <aside className="space-y-5">
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="m-0 text-base">Course Curriculum</h3>
                  <button
                    type="button"
                    className="text-xs font-bold bg-transparent border-none cursor-pointer underline"
                    style={{ color: 'var(--accent)' }}
                    onClick={() => setUnlockedOverride((v) => !v)}
                  >
                    {unlockedOverride ? 'Lock Milestones' : 'Unlock All'}
                  </button>
                </div>

                <div className="space-y-3">
                  {(meta?.chapters || []).map((chapter) => {
                    const locked = isChapterLocked(chapter);
                    const isOpen = openChapters[chapter.id];
                    const chapterDoneCount = chapter.lessons.filter((l) =>
                      state.completedLessonIds.includes(l.id),
                    ).length;

                    return (
                      <div
                        key={chapter.id}
                        className="rounded border overflow-hidden"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenChapters((prev) => ({
                              ...prev,
                              [chapter.id]: !prev[chapter.id],
                            }))
                          }
                          className="w-full text-left p-3 flex items-center justify-between gap-2 bg-transparent border-none cursor-pointer"
                          style={{ background: 'var(--page-bg)', color: 'var(--heading)' }}
                        >
                          <div>
                            <div className="font-bold text-sm flex items-center gap-1.5">
                              {locked ? <Lock size={13} /> : <Unlock size={13} />}
                              {chapter.title}
                            </div>
                            <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
                              {chapterDoneCount}/{chapter.lessons.length} completed
                            </div>
                          </div>
                          <ChevronDown
                            size={16}
                            className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              variants={accordionVariants}
                              initial="collapsed"
                              animate="expanded"
                              exit="collapsed"
                              className="p-2 space-y-1.5"
                            >
                              {locked && (
                                <p className="text-xs px-2 py-1 m-0" style={{ color: 'var(--muted)' }}>
                                  Complete {chapter.unlockRequirement} lesson in Chapter 1 or click &ldquo;Unlock All&rdquo; above.
                                </p>
                              )}
                              {chapter.lessons.map((lesson) => {
                                const done = state.completedLessonIds.includes(lesson.id);
                                const active = activeLesson?.id === lesson.id;
                                return (
                                  <button
                                    key={lesson.id}
                                    type="button"
                                    disabled={locked}
                                    onClick={() => setActiveLessonId(lesson.id)}
                                    className="w-full text-left p-2 rounded border text-xs flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50"
                                    style={{
                                      borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                                      background: active ? 'var(--success-bg)' : 'var(--surface)',
                                      color: 'var(--text)',
                                    }}
                                  >
                                    <span className="font-bold">{lesson.title}</span>
                                    <span className="shrink-0 tabular-nums">
                                      {done ? '✓' : `${lesson.durationMin}m`}
                                    </span>
                                  </button>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {activeLesson && (
                <div className="card">
                  <h3 className="text-base mb-2">Topic Completion Checklist</h3>
                  <div className="space-y-2">
                    {activeLesson.topics.map((topic) => {
                      const checked = state.completedTopics.includes(topic);
                      return (
                        <label
                          key={topic}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTopicCompleted(topic)}
                          />
                          <span className={checked ? 'line-through opacity-75' : ''}>
                            {topic}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="card">
                <h3 className="text-base mb-2">Learning Milestones</h3>
                <ul className="pl-5 m-0 space-y-1.5 text-sm">
                  {(meta?.milestones || []).map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Related Courses */}
          <div className="mt-12">
            <h2>Related Courses</h2>
            <div className="grid-3">
              {relatedCourses.map((rel) => (
                <TiltCard key={rel.code} className="flex flex-col justify-between">
                  <div>
                    <span className="course-code">{rel.code}</span>
                    <h3>{rel.title}</h3>
                    <p className="text-sm">{rel.description}</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline py-1.5 px-3 text-xs mt-2 self-start"
                    onClick={() => onOpenCourse(rel.code)}
                  >
                    View Course
                  </button>
                </TiltCard>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CertificateModal
        open={showCertificate}
        onClose={() => setShowCertificate(false)}
        studentName={currentUser?.name || 'StudyHub Learner'}
        courseCode={course.code}
        courseTitle={course.title}
        instructorName={meta?.instructor.name || 'StudyHub Faculty'}
        completed={progress.percent === 100}
      />
    </AmbientBackground>
  );
}
