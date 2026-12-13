import { Suspense, lazy, useEffect, useState } from 'react';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { FloatingAiDrawer } from './components/edtech/FloatingAiDrawer.jsx';
import { LearningWorkspaceBar } from './components/edtech/LearningWorkspaceBar.jsx';
import {
  ConfettiCelebration,
  PageTransition,
  SkeletonCard,
  ToastContainer,
} from './components/edtech/MotionPrimitives.jsx';
import { CinematicCursorAndProgress } from './components/edtech3d/CinematicCursorAndProgress.jsx';
import { ParticleConstellationCanvas } from './components/edtech3d/ParticleConstellationCanvas.jsx';
import { LearningProvider, useLearning } from './context/LearningContext.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { CoursesPage } from './pages/CoursesPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { WhyUsPage } from './pages/WhyUsPage.jsx';
import {
  getCurrentUser,
  getStoredTheme,
  saveCurrentUser,
  saveStoredTheme,
} from './utils/auth.js';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage })),
);
const CourseDetailPage = lazy(() =>
  import('./pages/CourseDetailPage.jsx').then((m) => ({
    default: m.CourseDetailPage,
  })),
);
const PlannerPage = lazy(() =>
  import('./pages/PlannerPage.jsx').then((m) => ({ default: m.PlannerPage })),
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage.jsx').then((m) => ({ default: m.PracticePage })),
);
const CommunityPage = lazy(() =>
  import('./pages/CommunityPage.jsx').then((m) => ({ default: m.CommunityPage })),
);
const AiTutorPage = lazy(() =>
  import('./components/edtech/AiAssistantPanel.jsx').then((m) => ({
    default: m.AiTutorPage,
  })),
);

const PAGE_TITLES = {
  home: 'StudyHub - Home',
  courses: 'StudyHub - Courses',
  'why-us': 'StudyHub - Why Us',
  about: 'StudyHub - About',
  contact: 'StudyHub - Contact',
  login: 'StudyHub - Login / Sign Up',
  dashboard: 'StudyHub - Student Dashboard',
  'course-detail': 'StudyHub - Course Classroom',
  planner: 'StudyHub - Study Planner & Notebook',
  practice: 'StudyHub - Practice & Quizzes',
  community: 'StudyHub - Community & Leaderboard',
  'ai-tutor': 'StudyHub - AI Study Assistant',
};

function parseRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (
    raw === 'courses' ||
    raw === 'why-us' ||
    raw === 'about' ||
    raw === 'contact' ||
    raw === 'login' ||
    raw === 'dashboard' ||
    raw === 'course-detail' ||
    raw === 'planner' ||
    raw === 'practice' ||
    raw === 'community' ||
    raw === 'ai-tutor'
  ) {
    return raw;
  }
  return 'home';
}

function LazyFallback() {
  return (
    <section className="studyhub-section">
      <div className="container grid-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </section>
  );
}

function StudyHubShell() {
  const [currentPage, setCurrentPage] = useState(() => parseRouteFromHash());
  const [theme, setTheme] = useState(() => getStoredTheme());
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [selectedCourseCode, setSelectedCourseCode] = useState('CS 201');
  const [selectedLessonId, setSelectedLessonId] = useState(undefined);

  const { toasts, dismissToast, celebration, closeCelebration } = useLearning();

  useEffect(() => {
    document.body.classList.toggle('dark-theme', theme === 'dark');
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
  }, [currentPage]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (page) => {
    const targetHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCourseClassroom = (courseCode, lessonId) => {
    setSelectedCourseCode(courseCode);
    setSelectedLessonId(lessonId);
    navigate('course-detail');
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    saveCurrentUser(null);
    setCurrentUser(null);
  };

  return (
    <>
      <CinematicCursorAndProgress currentPage={currentPage} />
      <ParticleConstellationCanvas />
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <LearningWorkspaceBar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1 min-w-0 w-full">
        <PageTransition routeKey={currentPage}>
          <Suspense fallback={<LazyFallback />}>
            {currentPage === 'home' && (
              <HomePage
                currentUser={currentUser}
                onNavigate={navigate}
                onOpenCourse={openCourseClassroom}
              />
            )}
            {currentPage === 'courses' && (
              <CoursesPage onOpenCourse={openCourseClassroom} />
            )}
            {currentPage === 'why-us' && <WhyUsPage onNavigate={navigate} />}
            {currentPage === 'about' && <AboutPage />}
            {currentPage === 'contact' && <ContactPage />}
            {currentPage === 'login' && (
              <LoginPage
                onAuthSuccess={setCurrentUser}
                onNavigate={navigate}
              />
            )}
            {currentPage === 'dashboard' && (
              <DashboardPage
                currentUser={currentUser}
                onOpenCourse={openCourseClassroom}
                onNavigate={navigate}
              />
            )}
            {currentPage === 'course-detail' && (
              <CourseDetailPage
                courseCode={selectedCourseCode}
                initialLessonId={selectedLessonId}
                currentUser={currentUser}
                onOpenCourse={openCourseClassroom}
                onNavigate={navigate}
              />
            )}
            {currentPage === 'planner' && <PlannerPage />}
            {currentPage === 'practice' && <PracticePage />}
            {currentPage === 'community' && (
              <CommunityPage currentUser={currentUser} />
            )}
            {currentPage === 'ai-tutor' && (
              <AiTutorPage
                onOpenCourse={openCourseClassroom}
                onNavigate={navigate}
              />
            )}
          </Suspense>
        </PageTransition>
      </main>

      <Footer />

      <FloatingAiDrawer
        onOpenCourse={openCourseClassroom}
        onNavigate={navigate}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <ConfettiCelebration
        celebration={celebration}
        onClose={closeCelebration}
      />
    </>
  );
}

export default function App() {
  return (
    <LearningProvider>
      <StudyHubShell />
    </LearningProvider>
  );
}
