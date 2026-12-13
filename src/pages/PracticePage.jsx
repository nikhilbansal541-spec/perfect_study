import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, FileCheck, HelpCircle, Zap } from 'lucide-react';
import { COURSES } from '../data/courses';
import {
  COURSE_METADATA,
  DAILY_CHALLENGE_QUIZ,
  MOCK_TESTS,
} from '../data/edtechData.js';
import { useLearning } from '../context/LearningContext.jsx';
import {
  AmbientBackground,
  RevealSection,
  RippleButton,
  TiltCard,
} from '../components/edtech/MotionPrimitives.jsx';

function formatTimer(sec) {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function PracticePage() {
  const { state, recordQuizResult } = useLearning();

  const chapterQuizzes = useMemo(
    () =>
      COURSES.map((course) => {
        const meta = COURSE_METADATA[course.code];
        const questions = (meta?.chapters || []).flatMap((ch) =>
          ch.lessons.flatMap((l) => l.mcqs),
        );
        return {
          id: `chapter-${course.code}`,
          title: `${course.code}: ${course.title} MCQs`,
          durationSec: Math.max(120, questions.length * 45),
          questions,
        };
      }),
    [],
  );

  const allTests = useMemo(
    () => [DAILY_CHALLENGE_QUIZ, ...MOCK_TESTS, ...chapterQuizzes],
    [chapterQuizzes],
  );

  const [selectedTestId, setSelectedTestId] = useState(DAILY_CHALLENGE_QUIZ.id);
  const activeTest =
    allTests.find((t) => t.id === selectedTestId) || DAILY_CHALLENGE_QUIZ;

  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(activeTest.durationSec);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    setStarted(false);
    setSubmitted(false);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(activeTest.durationSec);
  }, [activeTest.id, activeTest.durationSec]);

  useEffect(() => {
    if (!started || submitted) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, submitted]);

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    const score = activeTest.questions.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0,
    );
    recordQuizResult(
      activeTest.id,
      activeTest.title,
      score,
      activeTest.questions.length,
    );
  };

  useEffect(() => {
    if (started && !submitted && secondsLeft === 0) {
      handleSubmit();
    }
  }, [secondsLeft, started, submitted]);

  const scoreCount = activeTest.questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0,
  );
  const scorePercent =
    activeTest.questions.length > 0
      ? Math.round((scoreCount / activeTest.questions.length) * 100)
      : 0;

  const currentQuestion = activeTest.questions[currentIdx];

  return (
    <AmbientBackground>
      <section className="hero">
        <div className="container">
          <h1>Practice Tests, Chapter MCQs & Daily Quiz Challenge</h1>
          <p>
            Sharpen exam readiness with timed mock tests, chapter-wise multiple
            choice questions, instant scoring, and detailed explanations.
          </p>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container space-y-8">
          <RevealSection>
            <div className="grid-3">
              <TiltCard>
                <div className="flex items-center gap-2 font-bold text-sm mb-2" style={{ color: 'var(--accent)' }}>
                  <Zap size={16} />
                  Daily Quiz Challenge
                </div>
                <p className="text-xs mb-3">
                  4 mixed questions across CS, Design & Data. Earn up to +120 XP.
                </p>
                <button
                  type="button"
                  className={`btn py-1.5 px-3 text-xs ${
                    selectedTestId === DAILY_CHALLENGE_QUIZ.id
                      ? 'btn-primary'
                      : 'btn-outline'
                  }`}
                  onClick={() => setSelectedTestId(DAILY_CHALLENGE_QUIZ.id)}
                >
                  Select Daily Sprint
                </button>
              </TiltCard>

              {MOCK_TESTS.map((mock) => (
                <TiltCard key={mock.id}>
                  <div className="flex items-center gap-2 font-bold text-sm mb-2" style={{ color: 'var(--accent)' }}>
                    <Clock size={16} />
                    Timed Mock Test
                  </div>
                  <h3 className="text-base mb-1">{mock.title}</h3>
                  <p className="text-xs mb-3">
                    {mock.questions.length} questions · {Math.round(mock.durationSec / 60)} min limit
                  </p>
                  <button
                    type="button"
                    className={`btn py-1.5 px-3 text-xs ${
                      selectedTestId === mock.id ? 'btn-primary' : 'btn-outline'
                    }`}
                    onClick={() => setSelectedTestId(mock.id)}
                  >
                    Load Mock Test
                  </button>
                </TiltCard>
              ))}
            </div>
          </RevealSection>

          {/* Chapter-wise MCQ Selector */}
          <RevealSection>
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl m-0">{activeTest.title}</h2>
                  <p className="text-xs m-0 mt-1" style={{ color: 'var(--muted)' }}>
                    {activeTest.questions.length} questions · Timed Quiz with Detailed Explanations
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Choose chapter quiz or mock test"
                    value={selectedTestId}
                    onChange={(e) => setSelectedTestId(e.target.value)}
                    className="p-2 rounded border text-xs"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  >
                    {allTests.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.questions.length} Qs)
                      </option>
                    ))}
                  </select>

                  <span
                    className="edtech-stat-chip text-xs"
                    style={{ color: secondsLeft <= 30 ? '#a6412e' : 'var(--heading)' }}
                  >
                    <Clock size={14} />
                    {formatTimer(secondsLeft)}
                  </span>
                </div>
              </div>

              {!started ? (
                <div className="p-6 rounded border text-center" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                  <HelpCircle size={32} className="mx-auto mb-2" style={{ color: 'var(--accent)' }} />
                  <h3 className="text-lg mb-2">Ready to Start Timed Practice?</h3>
                  <p className="text-sm max-w-lg mx-auto mb-4">
                    Your timer ({formatTimer(activeTest.durationSec)}) begins when
                    you press Start. Every submitted quiz awards XP and shows
                    step-by-step explanations.
                  </p>
                  <RippleButton
                    className="btn btn-primary"
                    onClick={() => setStarted(true)}
                  >
                    Start Timed Quiz
                  </RippleButton>
                </div>
              ) : !submitted && currentQuestion ? (
                <div className="space-y-4">
                  {/* Question Navigator */}
                  <div className="flex flex-wrap gap-1.5">
                    {activeTest.questions.map((q, idx) => {
                      const answered = answers[q.id] !== undefined;
                      const current = idx === currentIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          className="w-8 h-8 rounded border text-xs font-bold tabular-nums cursor-pointer"
                          style={{
                            borderColor: current ? 'var(--heading)' : 'var(--border)',
                            background: current
                              ? 'var(--heading)'
                              : answered
                                ? 'var(--accent)'
                                : 'var(--page-bg)',
                            color: current || answered ? '#ffffff' : 'var(--text)',
                          }}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded border" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                    <div className="text-xs font-bold mb-1" style={{ color: 'var(--accent)' }}>
                      Question {currentIdx + 1} of {activeTest.questions.length}
                    </div>
                    <h3 className="text-base mb-3">{currentQuestion.question}</h3>
                    <div className="space-y-2">
                      {currentQuestion.options.map((opt, optIdx) => {
                        const chosen = answers[currentQuestion.id] === optIdx;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [currentQuestion.id]: optIdx,
                              }))
                            }
                            className="w-full text-left p-3 rounded border text-sm cursor-pointer transition-colors"
                            style={{
                              borderColor: chosen ? 'var(--accent)' : 'var(--border)',
                              background: chosen ? 'var(--success-bg)' : 'var(--surface)',
                              color: 'var(--text)',
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-between gap-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={currentIdx === 0}
                        className="btn btn-outline py-1.5 px-3 text-xs disabled:opacity-40"
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={currentIdx >= activeTest.questions.length - 1}
                        className="btn btn-outline py-1.5 px-3 text-xs disabled:opacity-40"
                        onClick={() =>
                          setCurrentIdx((i) =>
                            Math.min(activeTest.questions.length - 1, i + 1),
                          )
                        }
                      >
                        Next
                      </button>
                    </div>
                    <RippleButton className="btn btn-primary text-xs" onClick={handleSubmit}>
                      Submit Quiz & View Explanations
                    </RippleButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="edtech-gradient-banner flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide opacity-85">
                        Instant Quiz Result
                      </div>
                      <h3 className="text-2xl m-0">
                        {scoreCount} / {activeTest.questions.length} Correct ({scorePercent}%)
                      </h3>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline bg-white text-slate-900 border-white py-1.5 px-4 text-xs"
                      onClick={() => {
                        setSubmitted(false);
                        setAnswers({});
                        setCurrentIdx(0);
                        setSecondsLeft(activeTest.durationSec);
                      }}
                    >
                      Retake Quiz
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-base">Detailed Answer Explanations</h3>
                    {activeTest.questions.map((q, idx) => {
                      const chosen = answers[q.id];
                      const correct = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="p-3.5 rounded border"
                          style={{
                            borderColor: correct ? 'var(--accent)' : '#a6412e',
                            background: 'var(--page-bg)',
                          }}
                        >
                          <div className="font-bold text-sm mb-1 flex items-center gap-2">
                            <CheckCircle2
                              size={15}
                              style={{ color: correct ? 'var(--accent)' : '#a6412e' }}
                            />
                            Q{idx + 1}. {q.question}
                          </div>
                          <div className="text-xs mb-1">
                            Your answer:{' '}
                            <strong>
                              {chosen !== undefined ? q.options[chosen] : 'Not answered'}
                            </strong>{' '}
                            · Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                          </div>
                          <div className="text-xs" style={{ color: 'var(--accent)' }}>
                            Explanation: {q.explanation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </RevealSection>

          {/* Past Results */}
          {state.quizHistory.length > 0 && (
            <RevealSection>
              <div className="card">
                <h2 className="text-lg flex items-center gap-2 mb-3">
                  <FileCheck size={18} style={{ color: 'var(--accent)' }} />
                  Recent Quiz & Mock Test History
                </h2>
                <div className="space-y-2">
                  {state.quizHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2.5 rounded border text-sm"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <span>{item.title}</span>
                      <span className="font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                        {item.score}/{item.total} ({Math.round((item.score / Math.max(1, item.total)) * 100)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </RevealSection>
          )}
        </div>
      </section>
    </AmbientBackground>
  );
}
