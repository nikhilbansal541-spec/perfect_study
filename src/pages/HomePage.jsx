import { Suspense, lazy, useRef, useState } from 'react';
import { CourseCard } from '../components/CourseCard.jsx';
import { CoursePlayer } from '../components/CoursePlayer.jsx';
import { HomeLearningStrip } from '../components/edtech/HomeLearningStrip.jsx';
import { Hero3DBackdrop } from '../components/edtech3d/Hero3DBackdrop.jsx';
import { CanvasErrorBoundary } from '../components/edtech3d/CanvasErrorBoundary.jsx';
import {
  AnimatedSplitHeading,
  TiltGlowCard3D,
} from '../components/edtech3d/AnimatedTextAndCards.jsx';
import { useGsapScrollEffects } from '../hooks/useGsapScrollEffects.js';
import { FEATURED_COURSES } from '../data/courses.js';

const InteractiveLearningLab3D = lazy(() =>
  import('../components/edtech3d/InteractiveLearningLab3D.jsx'),
);

export function HomePage({ currentUser, onNavigate, onOpenCourse }) {
  const [activeCourse, setActiveCourse] = useState(null);
  const pageRef = useRef(null);
  useGsapScrollEffects(pageRef, []);

  return (
    <div ref={pageRef}>
      <section className="hero sh3d-hero-enhanced">
        <Hero3DBackdrop />
        <div className="container">
          <AnimatedSplitHeading as="h1">
            Learn new skills with structured online courses
          </AnimatedSplitHeading>
          <p>
            StudyHub is a simple e-learning platform where every course has
            clear weekly lessons and one instructor to guide you through it.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary sh3d-sheen"
              onClick={() => onNavigate('courses')}
            >
              Browse Courses
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('about')}
            >
              Learn More
            </button>
          </div>
          {currentUser && (
            <p className="welcome-message">
              Welcome back, {currentUser.name}! Ready to keep learning?
            </p>
          )}
        </div>
      </section>

      <section className="studyhub-section" data-sh-animate="section">
        <div className="container">
          <h2>Why Choose StudyHub</h2>
          <div className="grid-3" data-sh-animate="stagger-grid">
            <TiltGlowCard3D className="flex">
              <div className="card">
                <h3>Clear Structure</h3>
                <p>
                  Every course is divided into weekly lessons, so you always know
                  what is next.
                </p>
              </div>
            </TiltGlowCard3D>
            <TiltGlowCard3D className="flex">
              <div className="card">
                <h3>Real Instructors</h3>
                <p>
                  Each course has one instructor you can reach out to with your
                  doubts.
                </p>
              </div>
            </TiltGlowCard3D>
            <TiltGlowCard3D className="flex">
              <div className="card">
                <h3>Learn at Your Pace</h3>
                <p>
                  Courses are self-paced but follow a weekly plan to keep you on
                  track.
                </p>
              </div>
            </TiltGlowCard3D>
          </div>
        </div>
      </section>

      <section className="studyhub-section alt-bg" data-sh-animate="section">
        <div className="container">
          <h2>Featured Courses</h2>
          <div className="grid-3" data-sh-animate="stagger-grid">
            {FEATURED_COURSES.map((course) => (
              <TiltGlowCard3D key={course.code} className="flex">
                <CourseCard
                  course={course}
                  onEnroll={setActiveCourse}
                />
              </TiltGlowCard3D>
            ))}
          </div>

          {activeCourse && (
            <CoursePlayer
              course={activeCourse}
              onClose={() => setActiveCourse(null)}
            />
          )}
        </div>
      </section>

      <section className="studyhub-section" data-sh-animate="section">
        <div className="container">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="mb-1">Interactive 3D Concept Explorer</h2>
              <p className="text-sm m-0" style={{ color: 'var(--muted)' }}>
                Rotate, zoom, and inspect live 3D learning models across computer science, physics, and design.
              </p>
            </div>
          </div>
          <CanvasErrorBoundary fallback={null}>
            <Suspense
              fallback={
                <div className="sh3d-lab-stage flex items-center justify-center text-sm">
                  Loading 3D Concept Lab...
                </div>
              }
            >
              <InteractiveLearningLab3D initialModel="bst" />
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      </section>

      {onOpenCourse && (
        <HomeLearningStrip
          onOpenCourse={onOpenCourse}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
