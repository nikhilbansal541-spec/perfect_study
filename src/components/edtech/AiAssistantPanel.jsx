import { useMemo, useState } from 'react';
import {
  Bot,
  BookOpen,
  FileText,
  HelpCircle,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { COURSES } from '../../data/courses';
import {
  COURSE_METADATA,
  getAllLessonsForCourse,
} from '../../data/edtechData.js';
import { useLearning } from '../../context/LearningContext.jsx';
import { RippleButton } from './MotionPrimitives.jsx';

function buildLocalAiReply(question, courseCode) {
  const q = question.toLowerCase();
  const course = COURSES.find((c) => c.code === courseCode) || COURSES[0];
  const meta = COURSE_METADATA[course.code];
  const lessons = getAllLessonsForCourse(course.code);

  if (q.includes('big-o') || q.includes('complexity') || q.includes('search')) {
    return 'Big-O describes how runtime or memory grows as input size n scales. Binary search runs in O(log n) because each comparison halves the sorted search space, while hash table lookups average O(1).';
  }
  if (q.includes('bfs') || q.includes('dfs') || q.includes('tree') || q.includes('graph')) {
    return 'Use BFS (queue) when you need the shortest path by edge count in an unweighted graph. Use DFS (stack/recursion) for cycle detection, topological ordering, or exploring full branches. Inorder traversal on a BST always outputs sorted keys.';
  }
  if (q.includes('css') || q.includes('grid') || q.includes('flex') || q.includes('html')) {
    return 'Use Flexbox for single-axis rows/navbars and CSS Grid (e.g. grid-template-columns: repeat(3, 1fr)) for 2D card layouts. Always pair <label for="..."> with inputs for accessible forms.';
  }
  if (q.includes('pandas') || q.includes('python') || q.includes('data') || q.includes('median')) {
    return 'In pandas, inspect datasets first with df.head(), df.info(), and df.isna().sum(). Use .loc for label-based indexing, .iloc for integer positions, and prefer median over mean when extreme outliers skew your distribution.';
  }
  if (q.includes('pricing') || q.includes('position') || q.includes('marketing') || q.includes('retention')) {
    return 'Strong positioning names a specific audience, problem, and measurable outcome. Pair value-based pricing with cohort retention tracking so you measure whether Week-1 learners stick around.';
  }

  const firstLesson = lessons[0];
  return `In ${course.code} (${course.title}), ${meta?.instructor.name} recommends starting with "${firstLesson?.title}": ${firstLesson?.summary} Ask about a specific topic like Big-O, BFS, CSS Grid, pandas, or pricing for a focused breakdown!`;
}

export function AiAssistantPanel({
  onOpenCourse,
  onNavigate,
  compact = false,
}) {
  const { state, getCourseProgress, recordQuizResult } = useLearning();

  const [mode, setMode] = useState('chat');
  const [selectedCourse, setSelectedCourse] = useState(COURSES[0].code);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am the StudyHub Demo AI Study Assistant. Ask any question about your courses, generate a quick practice quiz, or summarize lecture notes.',
    },
  ]);

  const [explainDepth, setExplainDepth] = useState('Beginner Intuition');
  const [notesInput, setNotesInput] = useState(
    'Big-O measures worst-case growth rate. Arrays offer O(1) random indexing while linked lists support O(1) head insertion. BFS uses a queue to find shortest unweighted paths.',
  );
  const [summaryOutput, setSummaryOutput] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);

  const courseLessons = useMemo(
    () => getAllLessonsForCourse(selectedCourse),
    [selectedCourse],
  );
  const [selectedTopic, setSelectedTopic] = useState(
    () => courseLessons[0]?.topics[0] || 'Asymptotic Growth',
  );

  const generatedQuiz = useMemo(
    () => courseLessons.flatMap((l) => l.mcqs).slice(0, 3),
    [courseLessons],
  );

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: chatInput.trim(),
    };
    const replyText = buildLocalAiReply(chatInput, selectedCourse);
    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: replyText,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setChatInput('');
  };

  const handleSummarizeNotes = () => {
    const sentences = notesInput
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const keyPoints = sentences.slice(0, 4);
    const keywords = Array.from(
      new Set(
        notesInput
          .split(/\s+/)
          .map((w) => w.replace(/[^a-zA-Z0-9-]/g, ''))
          .filter((w) => w.length >= 5),
      ),
    ).slice(0, 6);

    setSummaryOutput({
      keyPoints:
        keyPoints.length > 0
          ? keyPoints
          : ['Paste at least one complete sentence to summarize.'],
      keywords,
      flashcardPrompt: `Can you explain "${keyPoints[0] || 'this concept'}" in your own words without looking at your notes?`,
    });
  };

  const recommendations = useMemo(() => {
    const recs = [];
    COURSES.forEach((c) => {
      const prog = getCourseProgress(c.code);
      if (prog.percent > 0 && prog.percent < 100) {
        recs.push({
          title: `Finish ${c.code}: ${c.title} (${prog.percent}% done)`,
          actionLabel: 'Resume Course',
          onAction: () => onOpenCourse(c.code),
        });
      }
    });
    if (state.quizHistory.length === 0) {
      recs.push({
        title: 'Take the Daily Mixed Sprint Quiz to benchmark your readiness (+120 XP)',
        actionLabel: 'Open Practice',
        onAction: () => onNavigate('practice'),
      });
    }
    if (state.revisionQueue.length > 0) {
      recs.push({
        title: `Revise "${state.revisionQueue[0].topic}" in your Smart Revision Planner`,
        actionLabel: 'Open Planner',
        onAction: () => onNavigate('planner'),
      });
    }
    return recs.slice(0, 4);
  }, [getCourseProgress, onNavigate, onOpenCourse, state.quizHistory.length, state.revisionQueue]);

  return (
    <div className="space-y-5">
      <div
        className="p-3 rounded border flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ background: 'var(--hero-bg)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--heading)' }}>
          <Bot size={16} style={{ color: 'var(--accent)' }} />
          Demo AI Study Assistant — Local Curriculum Engine (No external AI API connected)
        </div>
        <select
          aria-label="Select course context"
          value={selectedCourse}
          onChange={(e) => {
            const nextCode = e.target.value;
            setSelectedCourse(nextCode);
            const firstTopic = getAllLessonsForCourse(nextCode)[0]?.topics[0];
            if (firstTopic) setSelectedTopic(firstTopic);
            setQuizAnswers({});
            setQuizChecked(false);
          }}
          className="p-1.5 rounded border text-xs"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          {COURSES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}: {c.title}
            </option>
          ))}
        </select>
      </div>

      {/* Mode Switcher */}
      <div className="edtech-filter-bar">
        {[
          { id: 'chat', label: 'Doubt Chat', icon: HelpCircle },
          { id: 'explain', label: 'Topic Explainer', icon: BookOpen },
          { id: 'quiz', label: 'AI Quiz Generator', icon: Sparkles },
          { id: 'summarize', label: 'Notes Summarizer', icon: FileText },
          { id: 'recommend', label: 'Smart Recommendations', icon: Wand2 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`edtech-filter-btn inline-flex items-center gap-1.5 ${
                mode === tab.id ? 'active' : ''
              }`}
              onClick={() => setMode(tab.id)}
            >
              <Icon size={13} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === 'chat' && (
        <div className="card space-y-3">
          <div
            className={`space-y-2.5 overflow-y-auto pr-1 ${
              compact ? 'max-h-60' : 'max-h-80'
            }`}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="p-3 rounded border text-sm"
                style={{
                  borderColor:
                    msg.role === 'assistant' ? 'var(--accent)' : 'var(--border)',
                  background:
                    msg.role === 'assistant' ? 'var(--page-bg)' : 'var(--surface)',
                }}
              >
                <div className="text-xs font-bold mb-1" style={{ color: 'var(--accent)' }}>
                  {msg.role === 'assistant' ? 'StudyHub Demo AI' : 'You'}
                </div>
                <div>{msg.text}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              'Explain Big-O notation',
              'BFS vs DFS difference?',
              'How does CSS Grid work?',
              'Tips for pandas DataFrames?',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="btn btn-outline py-1 px-2 text-xs"
                onClick={() => setChatInput(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask a study question or doubt..."
              className="flex-1 p-2.5 rounded border text-sm"
              style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
            />
            <RippleButton type="submit" className="btn btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5">
              <Send size={14} />
              Ask
            </RippleButton>
          </form>
        </div>
      )}

      {mode === 'explain' && (
        <div className="card space-y-4">
          <div className="flex flex-wrap gap-3">
            <label className="text-xs font-bold flex flex-col gap-1">
              Topic from {selectedCourse}
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="p-2 rounded border text-sm"
                style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
              >
                {courseLessons.flatMap((l) => l.topics).map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-bold flex flex-col gap-1">
              Explanation Depth
              <select
                value={explainDepth}
                onChange={(e) => setExplainDepth(e.target.value)}
                className="p-2 rounded border text-sm"
                style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
              >
                <option value="Beginner Intuition">Beginner Intuition</option>
                <option value="Exam-Ready Summary">Exam-Ready Summary</option>
                <option value="Practical Example">Practical Example</option>
              </select>
            </label>
          </div>

          <div
            className="p-4 rounded border space-y-2 text-sm"
            style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
          >
            <div className="font-bold" style={{ color: 'var(--accent)' }}>
              {selectedTopic} — {explainDepth}
            </div>
            <p className="m-0">
              {explainDepth === 'Beginner Intuition' &&
                `Think of ${selectedTopic} as a structured mental model inside ${selectedCourse}. Start by tracing one small 4-item example on paper before memorizing rules.`}
              {explainDepth === 'Exam-Ready Summary' &&
                `Key Exam Rule for ${selectedTopic}: State the core invariant first, compare time/space or tradeoff metrics, and verify boundary edge cases (empty input, single item, duplicates).`}
              {explainDepth === 'Practical Example' &&
                `Real-World Application of ${selectedTopic}: Applied directly in ${selectedCourse} weekly assignments—pair it with the Chapter MCQs and Important Questions in your Course Classroom.`}
            </p>
          </div>
        </div>
      )}

      {mode === 'quiz' && (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base m-0">
              Generated Practice Quiz · {selectedCourse}
            </h3>
            <button
              type="button"
              className="btn btn-outline py-1 px-2.5 text-xs"
              onClick={() => {
                setQuizAnswers({});
                setQuizChecked(false);
              }}
            >
              Reset Quiz
            </button>
          </div>

          {generatedQuiz.map((q, idx) => (
            <div
              key={q.id}
              className="p-3 rounded border space-y-2"
              style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}
            >
              <div className="font-bold text-sm">
                Q{idx + 1}. {q.question}
              </div>
              <div className="space-y-1.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = quizAnswers[q.id] === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={quizChecked}
                      onClick={() =>
                        setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className="w-full text-left px-3 py-1.5 rounded border text-xs cursor-pointer"
                      style={{
                        borderColor: quizChecked
                          ? isCorrect
                            ? 'var(--accent)'
                            : chosen
                              ? '#a6412e'
                              : 'var(--border)'
                          : chosen
                            ? 'var(--accent)'
                            : 'var(--border)',
                        background: chosen ? 'var(--success-bg)' : 'var(--surface)',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizChecked && (
                <div className="text-xs" style={{ color: 'var(--accent)' }}>
                  {q.explanation}
                </div>
              )}
            </div>
          ))}

          {!quizChecked && generatedQuiz.length > 0 && (
            <RippleButton
              className="btn btn-primary text-xs"
              onClick={() => {
                setQuizChecked(true);
                const score = generatedQuiz.reduce(
                  (sum, q) =>
                    quizAnswers[q.id] === q.correctIndex ? sum + 1 : sum,
                  0,
                );
                recordQuizResult(
                  `ai-${selectedCourse}`,
                  `AI Quiz (${selectedCourse})`,
                  score,
                  generatedQuiz.length,
                );
              }}
            >
              Grade Generated Quiz
            </RippleButton>
          )}
        </div>
      )}

      {mode === 'summarize' && (
        <div className="card space-y-3">
          <h3 className="text-base m-0">AI Notes Summarizer (Local Demo)</h3>
          <textarea
            rows={4}
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            placeholder="Paste lecture notes or textbook paragraphs here..."
            className="w-full p-2.5 rounded border text-sm"
            style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
          />
          <RippleButton
            className="btn btn-primary py-1.5 px-4 text-xs"
            onClick={handleSummarizeNotes}
          >
            Summarize & Extract Key Terms
          </RippleButton>

          {summaryOutput && (
            <div
              className="p-3.5 rounded border space-y-2 text-sm"
              style={{ background: 'var(--page-bg)', borderColor: 'var(--accent)' }}
            >
              <div className="font-bold text-xs" style={{ color: 'var(--accent)' }}>
                Bullet Summary
              </div>
              <ul className="pl-5 m-0 space-y-1 text-xs">
                {summaryOutput.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              <div className="text-xs pt-1">
                <strong>Key Terms:</strong> {summaryOutput.keywords.join(' · ')}
              </div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>
                <strong>Revision Prompt:</strong> {summaryOutput.flashcardPrompt}
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'recommend' && (
        <div className="card space-y-3">
          <h3 className="text-base m-0">
            Personalized Study & Revision Suggestions
          </h3>
          <div className="space-y-2.5">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded border text-sm"
                style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
              >
                <span>{rec.title}</span>
                <button
                  type="button"
                  className="btn btn-primary py-1 px-3 text-xs"
                  onClick={rec.onAction}
                >
                  {rec.actionLabel}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AiTutorPage({ onOpenCourse, onNavigate }) {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>AI Study Assistant & Revision Companion</h1>
          <p>
            Ask study questions, generate targeted practice quizzes, summarize
            lecture notes, and review personalized next-step suggestions.
          </p>
        </div>
      </section>
      <section className="studyhub-section">
        <div className="container">
          <AiAssistantPanel
            onOpenCourse={onOpenCourse}
            onNavigate={onNavigate}
          />
        </div>
      </section>
    </>
  );
}
