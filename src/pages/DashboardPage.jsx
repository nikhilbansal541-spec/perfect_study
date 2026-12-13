import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Bookmark,
  BookOpen,
  Clock,
  Flame,
  Play,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import {
  BADGES,
  COURSE_METADATA,
  SEED_LEADERBOARD,
  WEEKLY_CHALLENGES,
  getAllLessonsForCourse,
} from '../data/edtechData.js';
import { useLearning } from '../context/LearningContext.jsx';
import {
  AmbientBackground,
  AnimatedCounter,
  CircularProgress,
  RevealSection,
  RippleButton,
  TiltCard,
} from '../components/edtech/MotionPrimitives.jsx';
import { CertificateModal } from '../components/edtech/CertificateModal.jsx';
import { Hero3DBackdrop } from '../components/edtech3d/Hero3DBackdrop.jsx';
import { AnimatedSplitHeading } from '../components/edtech3d/AnimatedTextAndCards.jsx';

function formatSec(seconds) {
  const mins = Math.floor((seconds || 0) / 60);
  const secs = Math.floor((seconds || 0) % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DashboardPage({ currentUser, onOpenCourse, onNavigate }) {
  const {
    state,
    currentRank,
    subjectProgress,
    getCourseProgress,
    completedCoursesCount,
    addStudyMinutes,
    setDailyGoalMinutes,
    toggleBookmark,
  } = useLearning();

  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [certificateCourse, setCertificateCourse] = useState(null);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleStopAndLog = () => {
    setTimerRunning(false);
    const loggedMins = Math.max(1, Math.round(elapsedSeconds / 60));
    addStudyMinutes(loggedMins);
    setElapsedSeconds(0);
  };

  const dailyGoalPercent = Math.min(
    100,
    Math.round((state.todayStudyMinutes / Math.max(1, state.dailyGoalMinutes)) * 100),
  );

  const enrolledCourses = COURSES.filter((c) =>
    state.enrolledCodes.includes(c.code),
  );
  const recentlyViewedCourses = state.recentlyViewedCodes
    .map((code) => COURSES.find((c) => c.code === code))
    .filter(Boolean);
  const bookmarkedCourses = COURSES.filter((c) =>
    state.bookmarkedCodes.includes(c.code),
  );
  const recommendedCourses = COURSES.filter(
    (c) => !state.enrolledCodes.includes(c.code),
  ).slice(0, 3);

  const nextRankXp = currentRank.nextRank ? currentRank.nextRank.minXp : state.xp;
  const rankProgressPercent = currentRank.nextRank
    ? Math.min(
        100,
        Math.round(
          ((state.xp - currentRank.minXp) /
            Math.max(1, nextRankXp - currentRank.minXp)) *
            100,
        ),
      )
    : 100;

  const studentDisplayName = currentUser?.name || 'StudyHub Learner';

  const leaderboardEntries = [
    ...SEED_LEADERBOARD,
    {
      name: `${studentDisplayName} (You)`,
      xp: state.xp,
      streak: state.streakDays,
      rank: currentRank.name,
      isCurrentUser: true,
    },
  ]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 6);

  const challengeProgress = {
    lessons: state.completedLessonIds.length,
    quizzes: state.quizHistory.length,
    minutes: state.todayStudyMinutes,
  };

  const consistencyDays = Array.from({ length: 14 }, (_, idx) => {
    const fallback = state.studyHistory[idx % state.studyHistory.length] || 10;
    return idx === 13 ? state.todayStudyMinutes : fallback;
  });

  const monthlyPercent = Math.min(
    100,
    Math.round((state.completedLessonIds.length / state.monthlyGoalLessons) * 100),
  );

  return (
    <AmbientBackground>
      <section className="hero sh3d-hero-enhanced">
        <Hero3DBackdrop />
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-sm font-bold mb-1" style={{ color: 'var(--accent)' }}>
                Personalized Student Dashboard · Rank: {currentRank.name}
              </p>
              <AnimatedSplitHeading as="h1" className="mb-2">
                {`Welcome back, ${studentDisplayName}`}
              </AnimatedSplitHeading>
              <p className="mb-0">
                Track your weekly lessons, daily study goal, XP milestones, and
                course certificates in one workspace.
              </p>
            </div>
            <div className="edtech-glass p-4 flex items-center gap-4">
              <CircularProgress
                percent={dailyGoalPercent}
                size={76}
                label={`${state.todayStudyMinutes}/${state.dailyGoalMinutes}m`}
              />
              <div>
                <div className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                  Daily Learning Goal
                </div>
                <div className="text-lg font-bold tabular-nums" style={{ color: 'var(--heading)' }}>
                  {dailyGoalPercent}% Complete
                </div>
                <label className="text-xs flex items-center gap-2 mt-1">
                  Target:
                  <select
                    aria-label="Daily learning goal in minutes"
                    value={state.dailyGoalMinutes}
                    onChange={(event) => setDailyGoalMinutes(Number(event.target.value))}
                    className="border rounded px-1.5 py-0.5 text-xs"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                      color: 'var(--text)',
                    }}
                  >
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                  </select>
                </label>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container space-y-10">
          {/* Top KPI & Live Study Timer */}
          <RevealSection>
            <div className="edtech-grid-4">
              <TiltCard>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    LEARNING STREAK
                  </span>
                  <span className="edtech-streak-flame text-amber-600">
                    <Flame size={20} />
                  </span>
                </div>
                <div className="text-2xl font-bold" style={{ color: 'var(--heading)' }}>
                  <AnimatedCounter value={state.streakDays} suffix=" Days" />
                </div>
                <p className="text-xs mt-1 mb-0" style={{ color: 'var(--muted)' }}>
                  Keep learning daily to protect your streak
                </p>
              </TiltCard>

              <TiltCard>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    TOTAL XP · {currentRank.name}
                  </span>
                  <Sparkles size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="text-2xl font-bold" style={{ color: 'var(--heading)' }}>
                  <AnimatedCounter value={state.xp} suffix=" XP" />
                </div>
                <div className="edtech-progress-track mt-2">
                  <div
                    className="edtech-progress-fill"
                    style={{ width: `${rankProgressPercent}%` }}
                  />
                </div>
                <p className="text-xs mt-1 mb-0" style={{ color: 'var(--muted)' }}>
                  {currentRank.nextRank
                    ? `${currentRank.nextRank.minXp - state.xp} XP to ${currentRank.nextRank.name}`
                    : 'Top Rank Achieved'}
                </p>
              </TiltCard>

              <TiltCard>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    LESSONS & CERTIFICATES
                  </span>
                  <Award size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--heading)' }}>
                  <AnimatedCounter value={state.completedLessonIds.length} /> Done
                </div>
                <p className="text-xs mt-1 mb-0" style={{ color: 'var(--muted)' }}>
                  {completedCoursesCount} Course Certificate(s) unlocked
                </p>
              </TiltCard>

              <TiltCard>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                    STUDY TIME TRACKER
                  </span>
                  <Clock size={18} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="text-2xl font-bold tabular-nums" style={{ color: 'var(--heading)' }}>
                  {formatSec(elapsedSeconds)}
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    type="button"
                    className="btn btn-primary py-1 px-2.5 text-xs"
                    onClick={() => setTimerRunning((r) => !r)}
                  >
                    {timerRunning ? 'Pause' : 'Start Focus'}
                  </button>
                  {elapsedSeconds > 0 ? (
                    <button
                      type="button"
                      className="btn btn-outline py-1 px-2.5 text-xs"
                      onClick={handleStopAndLog}
                    >
                      Save Session
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline py-1 px-2.5 text-xs"
                      onClick={() => addStudyMinutes(15)}
                    >
                      +15m Log
                    </button>
                  )}
                </div>
              </TiltCard>
            </div>
          </RevealSection>

          {/* Continue Learning */}
          <RevealSection>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="m-0">Continue Learning</h2>
              <button
                type="button"
                className="btn btn-outline py-1.5 px-3 text-sm"
                onClick={() => onNavigate('courses')}
              >
                Explore All Courses
              </button>
            </div>
            <div className="grid-3">
              {enrolledCourses.map((course) => {
                const prog = getCourseProgress(course.code);
                const lessons = getAllLessonsForCourse(course.code);
                const nextLesson =
                  lessons.find((l) => !state.completedLessonIds.includes(l.id)) ||
                  lessons[0];
                const lastPos = nextLesson ? state.videoPositions[nextLesson.id] || 0 : 0;

                return (
                  <TiltCard key={course.code} className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="course-code m-0">{course.code}</span>
                        <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--muted)' }}>
                          {prog.percent}% Complete
                        </span>
                      </div>
                      <h3 className="text-lg mb-1">{course.title}</h3>
                      {nextLesson && (
                        <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>
                          Next: {nextLesson.title}
                          {lastPos > 0 ? ` · Resume at ${formatSec(lastPos)}` : ''}
                        </p>
                      )}
                      <div className="edtech-progress-track mb-3">
                        <div
                          className="edtech-progress-fill"
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <RippleButton
                        className="btn btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
                        onClick={() => onOpenCourse(course.code, nextLesson?.id)}
                      >
                        <Play size={14} />
                        {lastPos > 0 ? 'Resume Video' : 'Continue'}
                      </RippleButton>
                      <button
                        type="button"
                        className="btn btn-outline py-1.5 px-3 text-xs"
                        onClick={() => setCertificateCourse(course)}
                      >
                        {prog.percent === 100 ? 'Certificate' : 'Preview Cert'}
                      </button>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </RevealSection>

          {/* Subject-wise Progress & Study Consistency */}
          <RevealSection>
            <div className="edtech-grid-2">
              <div className="card">
                <h3 className="flex items-center gap-2">
                  <BookOpen size={18} style={{ color: 'var(--accent)' }} />
                  Subject-wise Progress
                </h3>
                <div className="space-y-4 mt-3">
                  {subjectProgress.map((item) => (
                    <div key={item.subject}>
                      <div className="flex justify-between text-sm font-bold mb-1">
                        <span>{item.subject}</span>
                        <span className="tabular-nums">
                          {item.completed}/{item.total} lessons ({item.percent}%)
                        </span>
                      </div>
                      <div className="edtech-progress-track">
                        <div
                          className="edtech-progress-fill"
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="flex items-center gap-2">
                  <Target size={18} style={{ color: 'var(--accent)' }} />
                  14-Day Study Consistency & Monthly Goal
                </h3>
                <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>
                  Daily study minutes across the last 2 weeks (darker = higher focus)
                </p>
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {consistencyDays.map((mins, index) => {
                    const intensity =
                      mins >= 40 ? 0.95 : mins >= 25 ? 0.65 : mins > 0 ? 0.35 : 0.1;
                    return (
                      <div
                        key={index}
                        className="edtech-heatmap-cell"
                        title={`Day ${index + 1}: ${mins} mins`}
                        style={{
                          backgroundColor: `rgba(47, 111, 104, ${intensity})`,
                          color: intensity >= 0.5 ? '#ffffff' : 'var(--text)',
                        }}
                      >
                        {mins}m
                      </div>
                    );
                  })}
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Monthly Goal ({state.completedLessonIds.length}/{state.monthlyGoalLessons} lessons)</span>
                    <span className="tabular-nums">{monthlyPercent}%</span>
                  </div>
                  <div className="edtech-progress-track">
                    <div
                      className="edtech-progress-fill"
                      style={{ width: `${monthlyPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>

          {/* Recently Viewed & Bookmarked Wishlist */}
          <RevealSection>
            <div className="edtech-grid-2">
              <div className="card">
                <h3>Recently Viewed Courses</h3>
                <div className="space-y-2.5 mt-3">
                  {recentlyViewedCourses.map((course) => {
                    const prog = getCourseProgress(course.code);
                    return (
                      <div
                        key={course.code}
                        className="flex items-center justify-between gap-3 p-2.5 rounded border"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div>
                          <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                            {course.code}
                          </div>
                          <div className="font-bold text-sm">{course.title}</div>
                          <div className="text-xs" style={{ color: 'var(--muted)' }}>
                            Progress: {prog.percent}%
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline py-1 px-2.5 text-xs"
                          onClick={() => onOpenCourse(course.code)}
                        >
                          Open
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <h3 className="flex items-center gap-2">
                  <Bookmark size={18} style={{ color: 'var(--accent)' }} />
                  Saved Bookmarks & Wishlist
                </h3>
                {bookmarkedCourses.length === 0 ? (
                  <p className="text-sm mt-2" style={{ color: 'var(--muted)' }}>
                    Bookmark courses from the catalog to save them here.
                  </p>
                ) : (
                  <div className="space-y-2.5 mt-3">
                    {bookmarkedCourses.map((course) => (
                      <div
                        key={course.code}
                        className="flex items-center justify-between gap-3 p-2.5 rounded border"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        <div>
                          <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                            {course.code} · {COURSE_METADATA[course.code]?.difficulty}
                          </div>
                          <div className="font-bold text-sm">{course.title}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn btn-primary py-1 px-2.5 text-xs"
                            onClick={() => onOpenCourse(course.code)}
                          >
                            Start
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline py-1 px-2.5 text-xs"
                            onClick={() => toggleBookmark(course.code)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </RevealSection>

          {/* Achievement Badges, Weekly Challenges, Leaderboard */}
          <RevealSection>
            <div className="edtech-grid-2">
              <div className="card">
                <h3 className="flex items-center gap-2">
                  <Trophy size={18} style={{ color: 'var(--accent)' }} />
                  Achievement Badges & Weekly Challenges
                </h3>
                <div className="grid grid-cols-2 gap-2.5 mt-3">
                  {BADGES.map((badge) => {
                    const unlocked = state.unlockedBadgeIds.includes(badge.id);
                    return (
                      <motion.div
                        key={badge.id}
                        whileHover={{ scale: 1.02 }}
                        className="p-2.5 rounded border"
                        style={{
                          borderColor: unlocked ? 'var(--accent)' : 'var(--border)',
                          background: unlocked ? 'var(--success-bg)' : 'var(--page-bg)',
                          opacity: unlocked ? 1 : 0.65,
                        }}
                      >
                        <div className="font-bold text-xs" style={{ color: 'var(--heading)' }}>
                          {unlocked ? '✓ ' : '🔒 '}
                          {badge.title}
                        </div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                          {badge.description}
                        </div>
                        <div className="text-xs font-bold mt-1" style={{ color: 'var(--accent)' }}>
                          +{badge.xpBonus} XP
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t space-y-3" style={{ borderColor: 'var(--border)' }}>
                  <h4 className="font-bold text-sm m-0">Weekly Challenges</h4>
                  {WEEKLY_CHALLENGES.map((ch) => {
                    const current = challengeProgress[ch.type] || 0;
                    const pct = Math.min(100, Math.round((current / ch.target) * 100));
                    return (
                      <div key={ch.id}>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span>{ch.title}</span>
                          <span className="tabular-nums">
                            {Math.min(current, ch.target)}/{ch.target} (+{ch.xp} XP)
                          </span>
                        </div>
                        <div className="edtech-progress-track">
                          <div className="edtech-progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="m-0">Student Leaderboard</h3>
                  <button
                    type="button"
                    className="btn btn-outline py-1 px-2.5 text-xs"
                    onClick={() => onNavigate('community')}
                  >
                    Full Community
                  </button>
                </div>
                <div className="space-y-2">
                  {leaderboardEntries.map((entry, idx) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between p-2.5 rounded border"
                      style={{
                        borderColor: entry.isCurrentUser ? 'var(--accent)' : 'var(--border)',
                        background: entry.isCurrentUser ? 'var(--success-bg)' : 'var(--page-bg)',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm tabular-nums w-6">
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-sm">{entry.name}</div>
                          <div className="text-xs" style={{ color: 'var(--muted)' }}>
                            {entry.rank} · {entry.streak}d streak
                          </div>
                        </div>
                      </div>
                      <span className="font-bold text-sm tabular-nums" style={{ color: 'var(--accent)' }}>
                        {entry.xp} XP
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>

          {/* Recommended Courses */}
          {recommendedCourses.length > 0 && (
            <RevealSection>
              <h2>Recommended For You</h2>
              <div className="grid-3">
                {recommendedCourses.map((course) => {
                  const meta = COURSE_METADATA[course.code];
                  return (
                    <TiltCard key={course.code} className="flex flex-col justify-between">
                      <div>
                        <span className="course-code">
                          {course.code} · {meta?.category}
                        </span>
                        <h3>{course.title}</h3>
                        <p className="text-sm">{course.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                          {meta?.difficulty} · {course.duration}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary py-1.5 px-3 text-xs"
                          onClick={() => onOpenCourse(course.code)}
                        >
                          Open Course
                        </button>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      {certificateCourse && (
        <CertificateModal
          open={Boolean(certificateCourse)}
          onClose={() => setCertificateCourse(null)}
          studentName={studentDisplayName}
          courseCode={certificateCourse.code}
          courseTitle={certificateCourse.title}
          instructorName={
            COURSE_METADATA[certificateCourse.code]?.instructor.name || 'StudyHub Faculty'
          }
          completed={getCourseProgress(certificateCourse.code).percent === 100}
        />
      )}
    </AmbientBackground>
  );
}
