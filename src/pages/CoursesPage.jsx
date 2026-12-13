import { useMemo, useRef, useState } from 'react';
import { Bookmark, Star } from 'lucide-react';
import { CourseCard } from '../components/CourseCard.jsx';
import { CoursePlayer } from '../components/CoursePlayer.jsx';
import {
  AnimatedSplitHeading,
  TiltGlowCard3D,
} from '../components/edtech3d/AnimatedTextAndCards.jsx';
import { useGsapScrollEffects } from '../hooks/useGsapScrollEffects.js';
import { COURSES } from '../data/courses.js';
import {
  CATEGORIES,
  DIFFICULTIES,
  getAllLessonsForCourse,
  getCourseMeta,
} from '../data/edtechData.js';
import { useLearning } from '../context/LearningContext.jsx';

export function CoursesPage({ onOpenCourse }) {
  const { state, getCourseProgress, toggleBookmark, enrollCourse } = useLearning();
  const pageRef = useRef(null);
  useGsapScrollEffects(pageRef, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null);

  const suggestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return COURSES.filter((course) => {
      const meta = getCourseMeta(course.code);
      return (
        course.title.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query) ||
        meta?.category.toLowerCase().includes(query) ||
        meta?.instructor.name.toLowerCase().includes(query)
      );
    }).slice(0, 5);
  }, [searchQuery]);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      const meta = getCourseMeta(course.code);
      const matchesQuery =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query) ||
        meta?.category.toLowerCase().includes(query) ||
        meta?.instructor.name.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' || meta?.category === selectedCategory;

      const matchesDifficulty =
        selectedDifficulty === 'All' || meta?.difficulty === selectedDifficulty;

      const matchesBookmark =
        !bookmarkedOnly || state.bookmarkedCodes.includes(course.code);

      return (
        matchesQuery &&
        matchesCategory &&
        matchesDifficulty &&
        matchesBookmark
      );
    });
  }, [
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    bookmarkedOnly,
    state.bookmarkedCodes,
  ]);

  const handleEnroll = (course) => {
    enrollCourse(course.code);
    setActiveCourse(course);
  };

  return (
    <section className="studyhub-section" ref={pageRef}>
      <div className="container">
        <AnimatedSplitHeading as="h1">Course Catalog</AnimatedSplitHeading>
        <p>Search for a course by name, topic, or instructor.</p>

        <div className="search-box edtech-search-wrap">
          <input
            type="text"
            id="searchInput"
            value={searchQuery}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search courses..."
            aria-label="Search courses"
          />

          {showSuggestions && suggestions.length > 0 && (
            <div className="edtech-suggestions-dropdown" role="listbox">
              {suggestions.map((item) => {
                const meta = getCourseMeta(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    className="edtech-suggestion-item"
                    onMouseDown={() => {
                      setSearchQuery(item.title);
                      setShowSuggestions(false);
                    }}
                  >
                    <span>
                      <strong>{item.code}</strong> · {item.title}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>
                      {meta?.instructor.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category & Difficulty Filters */}
        <div className="space-y-3 mb-6">
          <div className="edtech-filter-bar">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`edtech-filter-btn ${
                  selectedCategory === category ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="edtech-filter-bar">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                className={`edtech-filter-btn ${
                  selectedDifficulty === diff ? 'active' : ''
                }`}
                onClick={() => setSelectedDifficulty(diff)}
              >
                {diff === 'All' ? 'All Levels' : diff}
              </button>
            ))}
            <button
              type="button"
              className={`edtech-filter-btn inline-flex items-center gap-1.5 ${
                bookmarkedOnly ? 'active' : ''
              }`}
              onClick={() => setBookmarkedOnly((prev) => !prev)}
            >
              <Bookmark size={13} />
              Wishlist ({state.bookmarkedCodes.length})
            </button>
          </div>
        </div>

        {filteredCourses.length > 0 ? (
          <div className="grid-3">
            {filteredCourses.map((course) => {
              const meta = getCourseMeta(course.code);
              const lessonCount = getAllLessonsForCourse(course.code).length;
              const prog = getCourseProgress(course.code);
              const isBookmarked = state.bookmarkedCodes.includes(course.code);

              return (
                <div key={course.code} className="flex flex-col gap-2 h-full">
                  <TiltGlowCard3D className="flex flex-1" maxTilt={0}>
                    <CourseCard course={course} onEnroll={handleEnroll} />
                  </TiltGlowCard3D>
                  <div
                    className="p-3 rounded border text-xs flex flex-col justify-between gap-2 min-h-[110px]"
                    style={{
                      background: 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold" style={{ color: 'var(--muted)' }}>
                          {meta?.difficulty} · {lessonCount} lessons
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold">
                          <Star size={12} className="text-amber-500 fill-amber-500" />
                          {meta?.rating}
                        </span>
                      </div>

                      {prog.percent > 0 && (
                        <div>
                          <div className="flex justify-between mb-1 font-bold tabular-nums">
                            <span>Progress</span>
                            <span>{prog.percent}%</span>
                          </div>
                          <div className="edtech-progress-track">
                            <div
                              className="edtech-progress-fill"
                              style={{ width: `${prog.percent}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 mt-auto">
                      <button
                        type="button"
                        className="btn btn-outline py-1 px-2.5 text-xs inline-flex items-center gap-1"
                        onClick={() => toggleBookmark(course.code)}
                        aria-label={`Bookmark ${course.title}`}
                      >
                        <Bookmark
                          size={12}
                          className={isBookmarked ? 'fill-current' : ''}
                        />
                        {isBookmarked ? 'Saved' : 'Save'}
                      </button>
                      {onOpenCourse && (
                        <button
                          type="button"
                          className="btn btn-outline py-1 px-2.5 text-xs"
                          onClick={() => onOpenCourse(course.code)}
                        >
                          Open Classroom
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="no-results">
            <h3>No courses found</h3>
            <p>Try a different search term or clear active filters.</p>
          </div>
        )}

        {activeCourse && (
          <CoursePlayer
            course={activeCourse}
            onClose={() => setActiveCourse(null)}
          />
        )}
      </div>
    </section>
  );
}
