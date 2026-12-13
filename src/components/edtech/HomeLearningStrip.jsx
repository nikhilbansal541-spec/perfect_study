import { Flame, Play, Sparkles, Target } from 'lucide-react';
import { COURSES } from '../../data/courses';
import { COURSE_METADATA, getAllLessonsForCourse } from '../../data/edtechData.js';
import { useLearning } from '../../context/LearningContext.jsx';
import {
  AmbientBackground,
  CircularProgress,
  RevealSection,
  RippleButton,
  TiltCard,
} from './MotionPrimitives.jsx';

export function HomeLearningStrip({ onOpenCourse, onNavigate }) {
  const { state, currentRank, getCourseProgress } = useLearning();

  const enrolledCourses = COURSES.filter((c) =>
    state.enrolledCodes.includes(c.code),
  ).slice(0, 3);

  const recommendedCourses = COURSES.filter(
    (c) => !state.enrolledCodes.includes(c.code),
  ).slice(0, 3);

  const dailyGoalPercent = Math.min(
    100,
    Math.round(
      (state.todayStudyMinutes / Math.max(1, state.dailyGoalMinutes)) * 100,
    ),
  );

  return (
    <AmbientBackground>
      <section className="studyhub-section">
        <div className="container space-y-8">
          <RevealSection>
            <div className="edtech-gradient-banner flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide opacity-90 mb-1">
                  Your Learning Snapshot · Rank: {currentRank.name}
                </div>
                <h2 className="text-2xl m-0 mb-1">
                  {state.streakDays}-Day Learning Streak · {state.xp} XP
                </h2>
                <p className="text-sm m-0 opacity-90">
                  {state.todayStudyMinutes} / {state.dailyGoalMinutes} daily goal minutes completed today
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="bg-white/95 rounded p-2">
                  <CircularProgress
                    percent={dailyGoalPercent}
                    size={58}
                    label={`${dailyGoalPercent}%`}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-outline bg-white text-slate-900 border-white text-xs"
                    onClick={() => onNavigate('dashboard')}
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline border-white text-white text-xs"
                    onClick={() => onNavigate('practice')}
                  >
                    Daily Quiz
                  </button>
                </div>
              </div>
            </div>
          </RevealSection>

          <RevealSection>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="m-0 flex items-center gap-2">
                <Flame size={20} style={{ color: 'var(--accent)' }} />
                Continue Learning
              </h2>
              <button
                type="button"
                className="btn btn-outline py-1.5 px-3 text-xs"
                onClick={() => onNavigate('dashboard')}
              >
                View My Learning
              </button>
            </div>
            <div className="grid-3">
              {enrolledCourses.map((course) => {
                const prog = getCourseProgress(course.code);
                const lessons = getAllLessonsForCourse(course.code);
                const nextLesson =
                  lessons.find((l) => !state.completedLessonIds.includes(l.id)) ||
                  lessons[0];

                return (
                  <TiltCard key={course.code} className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span style={{ color: 'var(--accent)' }}>{course.code}</span>
                        <span className="tabular-nums" style={{ color: 'var(--muted)' }}>
                          {prog.percent}%
                        </span>
                      </div>
                      <h3 className="text-lg mb-1">{course.title}</h3>
                      <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>
                        {nextLesson ? `Next: ${nextLesson.title}` : course.description}
                      </p>
                      <div className="edtech-progress-track mb-3">
                        <div
                          className="edtech-progress-fill"
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                    </div>
                    <RippleButton
                      className="btn btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1.5 self-start"
                      onClick={() => onOpenCourse(course.code, nextLesson?.id)}
                    >
                      <Play size={13} />
                      Open Classroom
                    </RippleButton>
                  </TiltCard>
                );
              })}
            </div>
          </RevealSection>

          {recommendedCourses.length > 0 && (
            <RevealSection>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="m-0 flex items-center gap-2">
                  <Sparkles size={20} style={{ color: 'var(--accent)' }} />
                  Recommended Courses
                </h2>
                <button
                  type="button"
                  className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1"
                  onClick={() => onNavigate('courses')}
                >
                  <Target size={13} />
                  Filter Catalog
                </button>
              </div>
              <div className="grid-3">
                {recommendedCourses.map((course) => {
                  const meta = COURSE_METADATA[course.code];
                  return (
                    <TiltCard key={course.code} className="flex flex-col justify-between">
                      <div>
                        <span className="course-code">
                          {course.code} · {meta?.category} · {meta?.difficulty}
                        </span>
                        <h3>{course.title}</h3>
                        <p className="text-sm">{course.description}</p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline py-1.5 px-3 text-xs self-start"
                        onClick={() => onOpenCourse(course.code)}
                      >
                        Explore Syllabus
                      </button>
                    </TiltCard>
                  );
                })}
              </div>
            </RevealSection>
          )}
        </div>
      </section>
    </AmbientBackground>
  );
}
