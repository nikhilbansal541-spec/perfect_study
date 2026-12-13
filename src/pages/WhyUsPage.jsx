export function WhyUsPage({ onNavigate }) {
  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Why Choose StudyHub</h1>
          <p>
            There are plenty of places to take a course online. Here&apos;s
            what makes StudyHub different.
          </p>
        </div>
      </section>

      <section className="studyhub-section">
        <div className="container">
          <div className="grid-3">
            <div className="card">
              <h3>Clear Structure</h3>
              <p>
                Every course is broken into weekly lessons with a fixed plan, so
                you always know what&apos;s next and how far you&apos;ve come.
              </p>
            </div>
            <div className="card">
              <h3>Real Instructors</h3>
              <p>
                Each course has one instructor you can message directly, instead
                of a support queue that never really answers your question.
              </p>
            </div>
            <div className="card">
              <h3>Learn at Your Pace</h3>
              <p>
                Courses are self-paced, but the weekly structure keeps you
                moving forward instead of leaving things half-finished.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="studyhub-section alt-bg">
        <div className="container">
          <h2>Built for Students, by Students</h2>
          <p className="mb-4">
            StudyHub was built by second-year CS students who wanted an
            e-learning platform that felt simple and honest - no confusing
            menus, no hidden fees, just courses laid out clearly.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('courses')}
          >
            Browse Courses
          </button>
        </div>
      </section>
    </>
  );
}
