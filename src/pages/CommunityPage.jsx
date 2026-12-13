import { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Send,
  ThumbsUp,
  Trophy,
  Users,
} from 'lucide-react';
import { COURSES } from '../data/courses';
import { SEED_LEADERBOARD } from '../data/edtechData.js';
import { useLearning } from '../context/LearningContext.jsx';
import {
  AmbientBackground,
  RevealSection,
  RippleButton,
} from '../components/edtech/MotionPrimitives.jsx';

export function CommunityPage({ currentUser }) {
  const {
    state,
    currentRank,
    addForumPost,
    addForumReply,
    upvoteForumPost,
    toggleResolveDoubt,
  } = useLearning();

  const [filterType, setFilterType] = useState('all');
  const [postType, setPostType] = useState('doubt');
  const [courseCode, setCourseCode] = useState(COURSES[0].code);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  const authorName = currentUser?.name || 'StudyHub Learner';

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addForumPost({
      type: postType,
      courseCode,
      author: authorName,
      title,
      body,
    });
    setTitle('');
    setBody('');
  };

  const handleReplySubmit = (e, postId) => {
    e.preventDefault();
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    addForumReply(postId, authorName, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const visiblePosts =
    filterType === 'all'
      ? state.forumPosts
      : state.forumPosts.filter((p) => p.type === filterType);

  const leaderboard = [
    ...SEED_LEADERBOARD,
    {
      name: `${authorName} (You)`,
      xp: state.xp,
      streak: state.streakDays,
      rank: currentRank.name,
      isCurrentUser: true,
    },
  ].sort((a, b) => b.xp - a.xp);

  return (
    <AmbientBackground>
      <section className="hero">
        <div className="container">
          <h1>Doubt Solving, Discussion Forum & Leaderboard</h1>
          <p>
            Ask course doubts, discuss concepts with instructors and peers, and
            track your standing on the StudyHub learner leaderboard.
          </p>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container">
          <div className="edtech-course-layout">
            {/* Forum & Doubt Solving */}
            <div className="space-y-6">
              <RevealSection>
                <form onSubmit={handleCreatePost} className="card space-y-3">
                  <h2 className="text-xl m-0 flex items-center gap-2">
                    <MessageCircle size={20} style={{ color: 'var(--accent)' }} />
                    Ask a Doubt or Start a Discussion
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label="Post type"
                      value={postType}
                      onChange={(e) => setPostType(e.target.value)}
                      className="p-2 rounded border text-xs"
                      style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                    >
                      <option value="doubt">Doubt Question</option>
                      <option value="discussion">General Discussion</option>
                    </select>
                    <select
                      aria-label="Course tag"
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      className="p-2 rounded border text-xs"
                      style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                    >
                      {COURSES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Title of your doubt or topic..."
                    className="w-full p-2.5 rounded border text-sm"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  />
                  <textarea
                    rows={3}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Explain your question or share study insights..."
                    className="w-full p-2.5 rounded border text-sm"
                    style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                  />
                  <RippleButton type="submit" className="btn btn-primary py-1.5 px-4 text-xs inline-flex items-center gap-1.5">
                    <Send size={14} />
                    Post to Community (+25 XP)
                  </RippleButton>
                </form>
              </RevealSection>

              <div className="edtech-filter-bar">
                {[
                  { id: 'all', label: 'All Posts' },
                  { id: 'doubt', label: 'Doubt Solving' },
                  { id: 'discussion', label: 'Student Discussions' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`edtech-filter-btn ${filterType === tab.id ? 'active' : ''}`}
                    onClick={() => setFilterType(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {visiblePosts.map((post) => (
                  <div key={post.id} className="card space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold" style={{ color: 'var(--accent)' }}>
                        {post.type === 'doubt' ? 'Doubt' : 'Discussion'} · {post.courseCode} · {post.author} · {post.timestamp}
                      </span>
                      {post.type === 'doubt' && (
                        <button
                          type="button"
                          onClick={() => toggleResolveDoubt(post.id)}
                          className="btn btn-outline py-0.5 px-2 text-xs inline-flex items-center gap-1"
                        >
                          <CheckCircle2 size={12} />
                          {post.resolved ? 'Resolved' : 'Mark Resolved'}
                        </button>
                      )}
                    </div>

                    <h3 className="text-base m-0">{post.title}</h3>
                    <p className="text-sm m-0">{post.body}</p>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => upvoteForumPost(post.id)}
                        className="btn btn-outline py-1 px-2.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <ThumbsUp size={13} />
                        Helpful ({post.upvotes})
                      </button>
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>
                        {post.replies.length} reply(ies)
                      </span>
                    </div>

                    {post.replies.length > 0 && (
                      <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                        {post.replies.map((rep) => (
                          <div
                            key={rep.id}
                            className="p-2.5 rounded border text-xs"
                            style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                          >
                            <div className="font-bold mb-0.5" style={{ color: 'var(--heading)' }}>
                              {rep.author} · {rep.timestamp}
                            </div>
                            <div>{rep.body}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => handleReplySubmit(e, post.id)}
                      className="flex gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={replyDrafts[post.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder="Write a helpful reply (+15 XP)..."
                        className="flex-1 p-2 rounded border text-xs"
                        style={{ background: 'var(--page-bg)', borderColor: 'var(--border)' }}
                      />
                      <button type="submit" className="btn btn-primary py-1.5 px-3 text-xs">
                        Reply
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </div>

            {/* Leaderboard Sidebar */}
            <aside className="space-y-5">
              <div className="card">
                <h2 className="text-lg flex items-center gap-2 mb-3">
                  <Trophy size={18} style={{ color: 'var(--accent)' }} />
                  Weekly XP Leaderboard
                </h2>
                <div className="space-y-2">
                  {leaderboard.map((entry, idx) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between p-2.5 rounded border text-sm"
                      style={{
                        borderColor: entry.isCurrentUser ? 'var(--accent)' : 'var(--border)',
                        background: entry.isCurrentUser ? 'var(--success-bg)' : 'var(--page-bg)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold tabular-nums w-6">#{idx + 1}</span>
                        <div>
                          <div className="font-bold">{entry.name}</div>
                          <div className="text-xs" style={{ color: 'var(--muted)' }}>
                            {entry.rank} · {entry.streak}d streak
                          </div>
                        </div>
                      </div>
                      <span className="font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                        {entry.xp} XP
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="text-base flex items-center gap-2 mb-2">
                  <Users size={16} style={{ color: 'var(--accent)' }} />
                  Community Guidelines
                </h3>
                <ul className="pl-5 m-0 space-y-1.5 text-xs">
                  <li>Tag your course code so mentors can respond faster.</li>
                  <li>Include what you already tried when asking a coding doubt.</li>
                  <li>Earn XP by helping classmates and marking solved doubts.</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </AmbientBackground>
  );
}
