import { useState } from 'react';
import {
  BookMarked,
  Calendar,
  CheckSquare,
  Download,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import { useLearning } from '../context/LearningContext.jsx';
import {
  AmbientBackground,
  RevealSection,
  RippleButton,
} from '../components/edtech/MotionPrimitives.jsx';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function PlannerPage() {
  const {
    state,
    addPlannerTask,
    togglePlannerTask,
    deletePlannerTask,
    addWeeklyScheduleItem,
    removeWeeklyScheduleItem,
    markRevisionDone,
    addRevisionItem,
    addNotebookEntry,
    deleteNotebookEntry,
  } = useLearning();

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCourse, setTaskCourse] = useState(COURSES[0].code);
  const [taskPriority, setTaskPriority] = useState('Medium');

  const [schedDay, setSchedDay] = useState('Tue');
  const [schedTime, setSchedTime] = useState('6:00 PM');
  const [schedTitle, setSchedTitle] = useState('');
  const [schedCourse, setSchedCourse] = useState(COURSES[0].code);

  const [revTopic, setRevTopic] = useState('');
  const [revCourse, setRevCourse] = useState(COURSES[0].code);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteCourse, setNoteCourse] = useState(COURSES[0].code);
  const [noteContent, setNoteContent] = useState('');
  const [noteFilter, setNoteFilter] = useState('All');

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addPlannerTask(taskTitle, taskCourse, taskPriority);
    setTaskTitle('');
  };

  const handleAddSchedule = (e) => {
    e.preventDefault();
    if (!schedTitle.trim()) return;
    addWeeklyScheduleItem(schedDay, schedTime, schedTitle, schedCourse);
    setSchedTitle('');
  };

  const handleAddRevision = (e) => {
    e.preventDefault();
    if (!revTopic.trim()) return;
    addRevisionItem(revCourse, revTopic);
    setRevTopic('');
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addNotebookEntry(noteCourse, noteTitle, noteContent);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleExportNotebook = () => {
    const content = state.notebookEntries
      .map(
        (n) =>
          `[${n.courseCode}] ${n.title} (${n.updatedAt})\n${n.content}\n----------------------------------------`,
      )
      .join('\n\n');
    const blob = new Blob([content || 'No notes saved yet.'], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'StudyHub-Digital-Notebook.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredNotes =
    noteFilter === 'All'
      ? state.notebookEntries
      : state.notebookEntries.filter((n) => n.courseCode === noteFilter);

  return (
    <AmbientBackground>
      <section className="hero">
        <div className="container">
          <h1>Study Planner, Revision & Digital Notebook</h1>
          <p>
            Organize daily study targets, schedule your weekly calendar, stay on
            top of spaced revisions, and keep all course notes in one notebook.
          </p>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container space-y-10">
          {/* Daily Study Planner + Smart Revision Planner */}
          <RevealSection>
            <div className="edtech-grid-2">
              <div className="card">
                <h2 className="text-xl flex items-center gap-2">
                  <CheckSquare size={20} style={{ color: 'var(--accent)' }} />
                  Daily Study Planner
                </h2>
                <form onSubmit={handleAddTask} className="space-y-2 mb-4">
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Add a study task for today..."
                    className="w-full p-2 rounded border text-sm"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  />
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label="Task course"
                      value={taskCourse}
                      onChange={(e) => setTaskCourse(e.target.value)}
                      className="p-1.5 rounded border text-xs"
                      style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                    >
                      {COURSES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Task priority"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                      className="p-1.5 rounded border text-xs"
                      style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                    <RippleButton type="submit" className="btn btn-primary py-1.5 px-3 text-xs inline-flex items-center gap-1">
                      <Plus size={14} />
                      Add Task
                    </RippleButton>
                  </div>
                </form>

                <div className="space-y-2">
                  {state.plannerTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded border text-sm"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <label className="flex items-center gap-2 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => togglePlannerTask(task.id)}
                        />
                        <span className={task.done ? 'line-through opacity-65' : ''}>
                          <strong>{task.courseCode}</strong> · {task.title}
                        </span>
                      </label>
                      <span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                        {task.priority}
                      </span>
                      <button
                        type="button"
                        onClick={() => deletePlannerTask(task.id)}
                        className="bg-transparent border-none cursor-pointer p-1"
                        style={{ color: 'var(--muted)' }}
                        aria-label="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl flex items-center gap-2">
                  <RefreshCw size={20} style={{ color: 'var(--accent)' }} />
                  Smart Revision Planner
                </h2>
                <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>
                  Queue important concepts for spaced repetition and earn +25 XP per review.
                </p>
                <form onSubmit={handleAddRevision} className="flex flex-wrap gap-2 mb-4">
                  <select
                    aria-label="Revision course"
                    value={revCourse}
                    onChange={(e) => setRevCourse(e.target.value)}
                    className="p-2 rounded border text-xs"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  >
                    {COURSES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={revTopic}
                    onChange={(e) => setRevTopic(e.target.value)}
                    placeholder="Topic to revise (e.g., BST Traversals)..."
                    className="flex-1 min-w-44 p-2 rounded border text-sm"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  />
                  <button type="submit" className="btn btn-primary py-1.5 px-3 text-xs">
                    Queue Topic
                  </button>
                </form>

                <div className="space-y-2">
                  {state.revisionQueue.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded border text-sm"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div>
                        <div className="font-bold">
                          {item.courseCode} · {item.topic}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--muted)' }}>
                          {item.dueLabel} · Reviewed {item.revisedCount} time(s)
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline py-1 px-2.5 text-xs shrink-0"
                        onClick={() => markRevisionDone(item.id)}
                      >
                        Mark Revised
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>

          {/* Weekly Study Calendar */}
          <RevealSection>
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl m-0 flex items-center gap-2">
                  <Calendar size={20} style={{ color: 'var(--accent)' }} />
                  Weekly Study Calendar
                </h2>
              </div>

              <form onSubmit={handleAddSchedule} className="flex flex-wrap gap-2 mb-5">
                <select
                  aria-label="Day of week"
                  value={schedDay}
                  onChange={(e) => setSchedDay(e.target.value)}
                  className="p-2 rounded border text-xs"
                  style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                >
                  {WEEK_DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  placeholder="6:00 PM"
                  className="w-28 p-2 rounded border text-xs"
                  style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                />
                <select
                  aria-label="Scheduled course"
                  value={schedCourse}
                  onChange={(e) => setSchedCourse(e.target.value)}
                  className="p-2 rounded border text-xs"
                  style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                >
                  {COURSES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={schedTitle}
                  onChange={(e) => setSchedTitle(e.target.value)}
                  placeholder="Session title..."
                  className="flex-1 min-w-44 p-2 rounded border text-sm"
                  style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                />
                <button type="submit" className="btn btn-primary py-1.5 px-3 text-xs">
                  Add to Calendar
                </button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {WEEK_DAYS.map((day) => {
                  const items = state.weeklySchedule.filter((s) => s.day === day);
                  return (
                    <div
                      key={day}
                      className="p-2.5 rounded border min-h-28"
                      style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}
                    >
                      <div className="font-bold text-xs mb-2 pb-1 border-b" style={{ borderColor: 'var(--border)' }}>
                        {day}
                      </div>
                      <div className="space-y-1.5">
                        {items.length === 0 ? (
                          <span className="text-xs" style={{ color: 'var(--muted)' }}>
                            Open
                          </span>
                        ) : (
                          items.map((item) => (
                            <div
                              key={item.id}
                              className="p-1.5 rounded border text-xs relative"
                              style={{ borderColor: 'var(--accent)', background: 'var(--surface)' }}
                            >
                              <div className="font-bold" style={{ color: 'var(--accent)' }}>
                                {item.time} · {item.courseCode}
                              </div>
                              <div>{item.title}</div>
                              <button
                                type="button"
                                onClick={() => removeWeeklyScheduleItem(item.id)}
                                className="text-xs underline bg-transparent border-none p-0 mt-1 cursor-pointer"
                                style={{ color: 'var(--muted)' }}
                              >
                                Remove
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </RevealSection>

          {/* Personal Digital Notebook */}
          <RevealSection>
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-xl m-0 flex items-center gap-2">
                  <BookMarked size={20} style={{ color: 'var(--accent)' }} />
                  Personal Digital Notebook
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter notes by course"
                    value={noteFilter}
                    onChange={(e) => setNoteFilter(e.target.value)}
                    className="p-1.5 rounded border text-xs"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  >
                    <option value="All">All Courses</option>
                    {COURSES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-outline py-1.5 px-3 text-xs inline-flex items-center gap-1.5"
                    onClick={handleExportNotebook}
                  >
                    <Download size={14} />
                    Download Notebook
                  </button>
                </div>
              </div>

              <form onSubmit={handleAddNote} className="space-y-2.5 mb-5 p-3 rounded border" style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Note course"
                    value={noteCourse}
                    onChange={(e) => setNoteCourse(e.target.value)}
                    className="p-2 rounded border text-xs"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                  >
                    {COURSES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Note title (e.g., Graph BFS Template)..."
                    className="flex-1 min-w-48 p-2 rounded border text-sm"
                    style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                  />
                </div>
                <textarea
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write definitions, formulas, or code snippets..."
                  className="w-full p-2 rounded border text-sm"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                />
                <RippleButton type="submit" className="btn btn-primary py-1.5 px-3 text-xs">
                  Save Note (+20 XP)
                </RippleButton>
              </form>

              <div className="grid-3">
                {filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded border flex flex-col justify-between"
                    style={{ borderColor: 'var(--border)', background: 'var(--page-bg)' }}
                  >
                    <div>
                      <div className="text-xs font-bold mb-1" style={{ color: 'var(--accent)' }}>
                        {note.courseCode} · {note.updatedAt}
                      </div>
                      <h3 className="text-base mb-1">{note.title}</h3>
                      <p className="text-xs whitespace-pre-wrap">{note.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteNotebookEntry(note.id)}
                      className="text-xs underline bg-transparent border-none p-0 mt-3 self-start cursor-pointer"
                      style={{ color: 'var(--muted)' }}
                    >
                      Delete Note
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </AmbientBackground>
  );
}
