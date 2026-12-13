import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { COURSES } from '../data/courses';
import {
  BADGES,
  COURSE_METADATA,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_FORUM_POSTS,
  RANKS,
  getAllLessonsForCourse,
} from '../data/edtechData.js';

const STORAGE_KEY = 'studyhub-edtech-state-v1';

const DEFAULT_STATE = {
  enrolledCodes: ['CS 201', 'CS 105'],
  recentlyViewedCodes: ['CS 201'],
  bookmarkedCodes: ['DES 110'],
  completedLessonIds: ['cs201-l1'],
  completedTopics: ['Asymptotic Growth'],
  videoPositions: { 'cs201-l1': 420, 'cs105-l1': 185 },
  lectureNotes: {
    'cs201-l1': 'Big-O drops constant factors. Hash maps trade O(n) space for O(1) average lookup.',
  },
  notebookEntries: [
    {
      id: 'nb-1',
      courseCode: 'CS 201',
      title: 'Complexity Cheat Sheet',
      content: 'Binary Search: O(log n) | Merge Sort: O(n log n) | Hash Lookup: O(1) avg.',
      updatedAt: 'Today',
    },
  ],
  xp: 180,
  streakDays: 3,
  dailyGoalMinutes: 45,
  todayStudyMinutes: 25,
  studyHistory: [15, 30, 40, 20, 45, 35, 25],
  plannerTasks: [
    { id: 'task-1', title: 'Watch CS 201 Lesson 1.2: Linked Lists', courseCode: 'CS 201', done: false, priority: 'High' },
    { id: 'task-2', title: 'Solve 5 Chapter MCQs in CS 105', courseCode: 'CS 105', done: true, priority: 'Medium' },
    { id: 'task-3', title: 'Summarize DES 110 Color Contrast Notes', courseCode: 'DES 110', done: false, priority: 'Low' },
  ],
  weeklySchedule: [
    { id: 'ws-1', day: 'Mon', time: '6:00 PM', title: 'CS 201 Trees & Graphs', courseCode: 'CS 201' },
    { id: 'ws-2', day: 'Wed', time: '5:30 PM', title: 'CS 105 CSS Grid Lab', courseCode: 'CS 105' },
    { id: 'ws-3', day: 'Fri', time: '7:00 PM', title: 'Practice Mock Quiz', courseCode: 'DAT 150' },
  ],
  revisionQueue: [
    { id: 'rev-1', courseCode: 'CS 201', topic: 'Big-O Asymptotic Bounds', dueLabel: 'Due Today', revisedCount: 1 },
    { id: 'rev-2', courseCode: 'CS 105', topic: 'Semantic HTML5 Landmarks', dueLabel: 'Tomorrow', revisedCount: 0 },
    { id: 'rev-3', courseCode: 'DAT 150', topic: 'Pandas .loc vs .iloc', dueLabel: 'In 2 days', revisedCount: 0 },
  ],
  quizHistory: [],
  courseReviews: {},
  forumPosts: INITIAL_FORUM_POSTS,
  notifications: INITIAL_ANNOUNCEMENTS,
  unlockedBadgeIds: ['first-lesson', 'streak-3'],
  communityContributions: 0,
  monthlyGoalLessons: 16,
};

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

/** @type {import('react').Context<any>} */
const LearningContext = createContext(null);

export function LearningProvider({ children }) {
  const [state, setState] = useState(() => loadInitialState());
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully.
    }
  }, [state]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((title, message = '') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const getCourseProgress = useCallback(
    (courseCode) => {
      const lessons = getAllLessonsForCourse(courseCode);
      if (lessons.length === 0) return { completed: 0, total: 0, percent: 0 };
      const completed = lessons.filter((l) =>
        state.completedLessonIds.includes(l.id),
      ).length;
      return {
        completed,
        total: lessons.length,
        percent: Math.round((completed / lessons.length) * 100),
      };
    },
    [state.completedLessonIds],
  );

  const completedCoursesCount = useMemo(
    () =>
      COURSES.filter((c) => {
        const prog = getCourseProgress(c.code);
        return prog.total > 0 && prog.completed === prog.total;
      }).length,
    [getCourseProgress],
  );

  const evaluateBadges = useCallback(
    (nextState) => {
      const statsForEval = {
        ...nextState,
        completedCoursesCount: COURSES.filter((c) => {
          const lessons = getAllLessonsForCourse(c.code);
          return (
            lessons.length > 0 &&
            lessons.every((l) => nextState.completedLessonIds.includes(l.id))
          );
        }).length,
      };

      const newlyUnlocked = BADGES.filter(
        (badge) =>
          !nextState.unlockedBadgeIds.includes(badge.id) &&
          badge.condition(statsForEval),
      );

      if (newlyUnlocked.length === 0) return nextState;

      const bonusXp = newlyUnlocked.reduce((sum, b) => sum + b.xpBonus, 0);
      const first = newlyUnlocked[0];
      setCelebration({
        title: `Badge Unlocked: ${first.title}!`,
        subtitle: first.description,
        xp: bonusXp,
      });

      return {
        ...nextState,
        xp: nextState.xp + bonusXp,
        unlockedBadgeIds: [
          ...nextState.unlockedBadgeIds,
          ...newlyUnlocked.map((b) => b.id),
        ],
      };
    },
    [],
  );

  const enrollCourse = useCallback(
    (courseCode) => {
      setState((prev) => {
        const enrolledCodes = prev.enrolledCodes.includes(courseCode)
          ? prev.enrolledCodes
          : [...prev.enrolledCodes, courseCode];
        const recentlyViewedCodes = [
          courseCode,
          ...prev.recentlyViewedCodes.filter((c) => c !== courseCode),
        ].slice(0, 6);
        return { ...prev, enrolledCodes, recentlyViewedCodes };
      });
    },
    [],
  );

  const recordRecentlyViewed = useCallback((courseCode) => {
    setState((prev) => ({
      ...prev,
      recentlyViewedCodes: [
        courseCode,
        ...prev.recentlyViewedCodes.filter((c) => c !== courseCode),
      ].slice(0, 6),
    }));
  }, []);

  const toggleBookmark = useCallback(
    (courseCode) => {
      setState((prev) => {
        const exists = prev.bookmarkedCodes.includes(courseCode);
        const bookmarkedCodes = exists
          ? prev.bookmarkedCodes.filter((c) => c !== courseCode)
          : [...prev.bookmarkedCodes, courseCode];
        pushToast(
          exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
          `${courseCode} ${exists ? 'removed from' : 'added to'} your bookmarks.`,
        );
        return { ...prev, bookmarkedCodes };
      });
    },
    [pushToast],
  );

  const markLessonCompleted = useCallback(
    (courseCode, lessonId, lessonTitle) => {
      setState((prev) => {
        if (prev.completedLessonIds.includes(lessonId)) {
          return prev;
        }
        const enrolledCodes = prev.enrolledCodes.includes(courseCode)
          ? prev.enrolledCodes
          : [...prev.enrolledCodes, courseCode];
        const completedLessonIds = [...prev.completedLessonIds, lessonId];
        const nextBase = {
          ...prev,
          enrolledCodes,
          completedLessonIds,
          xp: prev.xp + 60,
          todayStudyMinutes: prev.todayStudyMinutes + 15,
        };

        const lessons = getAllLessonsForCourse(courseCode);
        const justFinishedCourse =
          lessons.length > 0 &&
          lessons.every((l) => completedLessonIds.includes(l.id));

        if (justFinishedCourse) {
          setCelebration({
            title: `Congratulations! ${courseCode} Completed`,
            subtitle:
              'You completed 100% of this course. Your Certificate of Completion is now unlocked!',
            xp: 150,
          });
          nextBase.xp += 150;
        } else {
          pushToast('Lesson Completed (+60 XP)', lessonTitle);
        }

        return evaluateBadges(nextBase);
      });
    },
    [evaluateBadges, pushToast],
  );

  const toggleTopicCompleted = useCallback((topicName) => {
    setState((prev) => {
      const exists = prev.completedTopics.includes(topicName);
      const completedTopics = exists
        ? prev.completedTopics.filter((t) => t !== topicName)
        : [...prev.completedTopics, topicName];
      return {
        ...prev,
        completedTopics,
        xp: exists ? prev.xp : prev.xp + 10,
      };
    });
  }, []);

  const saveVideoPosition = useCallback((lessonId, seconds) => {
    setState((prev) => ({
      ...prev,
      videoPositions: {
        ...prev.videoPositions,
        [lessonId]: Math.max(0, Math.round(seconds)),
      },
    }));
  }, []);

  const saveLectureNote = useCallback(
    (lessonId, content) => {
      setState((prev) => ({
        ...prev,
        lectureNotes: { ...prev.lectureNotes, [lessonId]: content },
      }));
      pushToast('Lecture Note Saved', 'Synced to your browser storage.');
    },
    [pushToast],
  );

  const addNotebookEntry = useCallback(
    (courseCode, title, content) => {
      setState((prev) => {
        const entry = {
          id: `nb-${Date.now()}`,
          courseCode,
          title: title.trim(),
          content: content.trim(),
          updatedAt: 'Just now',
        };
        const next = {
          ...prev,
          notebookEntries: [entry, ...prev.notebookEntries],
          xp: prev.xp + 20,
        };
        pushToast('Note Added (+20 XP)', title);
        return evaluateBadges(next);
      });
    },
    [evaluateBadges, pushToast],
  );

  const deleteNotebookEntry = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notebookEntries: prev.notebookEntries.filter((n) => n.id !== id),
    }));
  }, []);

  const addStudyMinutes = useCallback(
    (minutes) => {
      if (minutes <= 0) return;
      setState((prev) => {
        const updatedHistory = [...prev.studyHistory];
        updatedHistory[updatedHistory.length - 1] =
          (updatedHistory[updatedHistory.length - 1] || 0) + minutes;
        const xpGain = minutes * 2;
        pushToast(
          `Logged ${minutes} Study Minutes`,
          `+${xpGain} XP added to your daily progress.`,
        );
        return {
          ...prev,
          todayStudyMinutes: prev.todayStudyMinutes + minutes,
          studyHistory: updatedHistory,
          xp: prev.xp + xpGain,
        };
      });
    },
    [pushToast],
  );

  const setDailyGoalMinutes = useCallback((minutes) => {
    setState((prev) => ({
      ...prev,
      dailyGoalMinutes: Math.max(10, Math.min(240, Number(minutes) || 45)),
    }));
  }, []);

  const addPlannerTask = useCallback((title, courseCode, priority = 'Medium') => {
    setState((prev) => ({
      ...prev,
      plannerTasks: [
        {
          id: `task-${Date.now()}`,
          title: title.trim(),
          courseCode,
          done: false,
          priority,
        },
        ...prev.plannerTasks,
      ],
    }));
  }, []);

  const togglePlannerTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task,
      ),
    }));
  }, []);

  const deletePlannerTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      plannerTasks: prev.plannerTasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const addWeeklyScheduleItem = useCallback((day, time, title, courseCode) => {
    setState((prev) => ({
      ...prev,
      weeklySchedule: [
        ...prev.weeklySchedule,
        { id: `ws-${Date.now()}`, day, time, title: title.trim(), courseCode },
      ],
    }));
  }, []);

  const removeWeeklyScheduleItem = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      weeklySchedule: prev.weeklySchedule.filter((item) => item.id !== id),
    }));
  }, []);

  const markRevisionDone = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        revisionQueue: prev.revisionQueue.map((item) =>
          item.id === id
            ? {
                ...item,
                dueLabel: 'Revised Today',
                revisedCount: item.revisedCount + 1,
              }
            : item,
        ),
        xp: prev.xp + 25,
      }));
      pushToast('Revision Completed (+25 XP)', 'Topic spaced-repetition interval updated.');
    },
    [pushToast],
  );

  const addRevisionItem = useCallback((courseCode, topic) => {
    setState((prev) => ({
      ...prev,
      revisionQueue: [
        {
          id: `rev-${Date.now()}`,
          courseCode,
          topic: topic.trim(),
          dueLabel: 'Due Today',
          revisedCount: 0,
        },
        ...prev.revisionQueue,
      ],
    }));
  }, []);

  const recordQuizResult = useCallback(
    (quizId, title, score, total) => {
      const earned = score * 20 + (score / Math.max(1, total) >= 0.8 ? 40 : 0);
      setState((prev) => {
        const next = {
          ...prev,
          quizHistory: [
            {
              id: `${quizId}-${Date.now()}`,
              quizId,
              title,
              score,
              total,
              date: 'Just now',
            },
            ...prev.quizHistory,
          ].slice(0, 20),
          xp: prev.xp + earned,
        };
        if (total > 0 && score / total >= 0.8) {
          setCelebration({
            title: `Great Score on ${title}!`,
            subtitle: `You answered ${score} out of ${total} questions correctly.`,
            xp: earned,
          });
        } else {
          pushToast('Quiz Submitted', `Score: ${score}/${total} (+${earned} XP)`);
        }
        return evaluateBadges(next);
      });
    },
    [evaluateBadges, pushToast],
  );

  const addCourseReview = useCallback(
    (courseCode, author, rating, comment) => {
      setState((prev) => {
        const existing = prev.courseReviews[courseCode] || [];
        return {
          ...prev,
          courseReviews: {
            ...prev.courseReviews,
            [courseCode]: [
              {
                id: `rev-${Date.now()}`,
                author: author || 'StudyHub Learner',
                rating,
                comment: comment.trim(),
                date: 'Just now',
              },
              ...existing,
            ],
          },
          xp: prev.xp + 15,
        };
      });
      pushToast('Review Posted (+15 XP)', `Thanks for reviewing ${courseCode}!`);
    },
    [pushToast],
  );

  const addForumPost = useCallback(
    ({ type, courseCode, author, title, body }) => {
      setState((prev) => {
        const next = {
          ...prev,
          forumPosts: [
            {
              id: `post-${Date.now()}`,
              type,
              courseCode,
              author: author || 'StudyHub Learner',
              title: title.trim(),
              body: body.trim(),
              timestamp: 'Just now',
              resolved: false,
              upvotes: 1,
              replies: [],
            },
            ...prev.forumPosts,
          ],
          communityContributions: prev.communityContributions + 1,
          xp: prev.xp + 25,
        };
        pushToast('Posted to Community (+25 XP)', title);
        return evaluateBadges(next);
      });
    },
    [evaluateBadges, pushToast],
  );

  const addForumReply = useCallback(
    (postId, author, body) => {
      setState((prev) => {
        const next = {
          ...prev,
          forumPosts: prev.forumPosts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  replies: [
                    ...post.replies,
                    {
                      id: `rep-${Date.now()}`,
                      author: author || 'StudyHub Learner',
                      body: body.trim(),
                      timestamp: 'Just now',
                    },
                  ],
                }
              : post,
          ),
          communityContributions: prev.communityContributions + 1,
          xp: prev.xp + 15,
        };
        pushToast('Reply Added (+15 XP)', 'Helpful peer discussion recorded.');
        return evaluateBadges(next);
      });
    },
    [evaluateBadges, pushToast],
  );

  const upvoteForumPost = useCallback((postId) => {
    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((post) =>
        post.id === postId ? { ...post, upvotes: post.upvotes + 1 } : post,
      ),
    }));
  }, []);

  const toggleResolveDoubt = useCallback((postId) => {
    setState((prev) => ({
      ...prev,
      forumPosts: prev.forumPosts.map((post) =>
        post.id === postId ? { ...post, resolved: !post.resolved } : post,
      ),
    }));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const currentRank = useMemo(() => {
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (state.xp >= r.minXp) rank = r;
    }
    const nextRank = RANKS.find((r) => r.minXp > state.xp) || null;
    return { ...rank, nextRank };
  }, [state.xp]);

  const subjectProgress = useMemo(() => {
    const groups = {};
    COURSES.forEach((c) => {
      const cat = COURSE_METADATA[c.code]?.category || 'General';
      if (!groups[cat]) groups[cat] = { completed: 0, total: 0 };
      const prog = getCourseProgress(c.code);
      groups[cat].completed += prog.completed;
      groups[cat].total += prog.total;
    });
    return Object.entries(groups).map(([subject, counts]) => ({
      subject,
      ...counts,
      percent:
        counts.total > 0
          ? Math.round((counts.completed / counts.total) * 100)
          : 0,
    }));
  }, [getCourseProgress]);

  const value = {
    state,
    toasts,
    dismissToast,
    pushToast,
    celebration,
    closeCelebration: () => setCelebration(null),
    completedCoursesCount,
    currentRank,
    subjectProgress,
    getCourseProgress,
    enrollCourse,
    recordRecentlyViewed,
    toggleBookmark,
    markLessonCompleted,
    toggleTopicCompleted,
    saveVideoPosition,
    saveLectureNote,
    addNotebookEntry,
    deleteNotebookEntry,
    addStudyMinutes,
    setDailyGoalMinutes,
    addPlannerTask,
    togglePlannerTask,
    deletePlannerTask,
    addWeeklyScheduleItem,
    removeWeeklyScheduleItem,
    markRevisionDone,
    addRevisionItem,
    recordQuizResult,
    addCourseReview,
    addForumPost,
    addForumReply,
    upvoteForumPost,
    toggleResolveDoubt,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  );
}

/** @returns {any} */
export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
