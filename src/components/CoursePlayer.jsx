import { useEffect, useRef } from 'react';

export function CoursePlayer({ course, onClose }) {
  const playerRef = useRef(null);

  useEffect(() => {
    playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [course.code]);

  const youtubeUrl = `https://www.youtube.com/watch?v=${course.youtubeId}`;
  const embedUrl = `https://www.youtube.com/embed/${course.youtubeId}`;

  return (
    <section
      ref={playerRef}
      id="coursePlayer"
      className="course-player"
      aria-live="polite"
    >
      <h2>{course.title} — Introductory Lesson</h2>
      <p>{course.lessonDescription}</p>

      <div className="video-frame">
        <iframe
          title={`${course.title} lesson video`}
          src={embedUrl}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>

      <div className="hero-actions items-center">
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          Watch this lesson on YouTube
        </a>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          Close
        </button>
      </div>
    </section>
  );
}
