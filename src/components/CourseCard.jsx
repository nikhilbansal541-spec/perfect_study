export function CourseCard({ course, onEnroll }) {
  return (
    <article className="course-card">
      <span className="course-code">{course.code}</span>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <div className="course-footer">
        <span>{course.duration}</span>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onEnroll(course)}
        >
          Enroll
        </button>
      </div>
    </article>
  );
}
